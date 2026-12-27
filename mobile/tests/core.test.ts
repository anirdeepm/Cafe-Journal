// node --test tests/  (Node runs TypeScript directly)
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { nearby, search, sayDistance, type Ask } from '../src/core/cafe-query.ts';
import { createLinks, linkPayload, readPayload } from '../src/core/links.ts';
import { ASIDE_PREFIX, createStore, VISITS_KEY } from '../src/core/store.ts';
import { dateOf, isVisit, lookOf, summaryOf, unanswered, type Visit } from '../src/core/visit.ts';

function box(start: Record<string, string> = {}) {
  const m = new Map(Object.entries(start));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, String(v)), removeItem: (k: string) => void m.delete(k), key: (i: number) => [...m.keys()][i] ?? null, get length() { return m.size; }, m };
}
const visit = (id: string, more = {}): Visit => ({ id, name: 'Sienna', area: 'Hindustan Park, Kolkata', time: 1798020000000, day: '2026-12-23', source: 'matched', answers: { taste: 'good', atmosphere: 'quiet', purpose: 'work', returnIntent: 'yes' }, ...more });

test('visits are saved, edited, removed and survive a restart', () => {
  const b = box(), s = createStore(() => b);
  s.upsert(visit('a')); s.upsert(visit('b', { time: 1798020001000 }));
  s.upsert({ ...s.get('a')!, name: 'Sienna Store' });
  const again = createStore(() => b);
  assert.deepEqual(again.list().map((v) => [v.id, v.name, v.number]), [['b', 'Sienna', 2], ['a', 'Sienna Store', 1]]);
  again.remove('b'); assert.equal(createStore(() => b).list().length, 1);
});
test('a journal written by the web app opens, sample visits included', () => {
  const b = box({ [VISITS_KEY]: JSON.stringify({ version: 2, visits: [visit('w', { source: 'sample', sticker: 4, sx: 560, sy: 318 })] }) });
  assert.deepEqual(lookOf(createStore(() => b).list()[0]), { sticker: 4, sx: 560, sy: 318 });
});
test('damaged data is copied before it is replaced', () => {
  const raw = JSON.stringify({ version: 2, visits: [visit('ok'), { id: 'bad' }] }), b = box({ [VISITS_KEY]: raw }), s = createStore(() => b);
  assert.equal(s.list().length, 1);
  assert.deepEqual(Object.values(s.unreadable()), [raw]);
  assert.ok([...b.m.keys()].some((k) => k.startsWith(ASIDE_PREFIX)));
});
test('storage that refuses writes keeps visits for the session', () => {
  const s = createStore(() => ({ ...box(), setItem() { throw Error('full'); } }) as any);
  s.upsert(visit('a')); assert.equal(s.list().length, 1); assert.equal(s.isSessionOnly(), true);
});
test('unknown answers are refused', () => {
  assert.equal(isVisit(visit('a', { answers: { ...visit('a').answers, taste: 'toString' } })), false);
  assert.throws(() => createStore(() => box()).upsert({ id: 'x' } as any));
});
test('the card text holds only the card', () => {
  assert.equal(summaryOf(visit('a', { photo: 'x.jpg' })), 'Sienna\nHindustan Park, Kolkata\n23 Dec 2026\nTaste: Good\nAtmosphere: Quiet\nBest for: Work\nReturn visit: Definitely');
  assert.equal(dateOf({ day: '2026-01-05' }), '5 Jan 2026');
  assert.deepEqual(unanswered({ ...visit('a'), answers: { taste: 'good' } }), ['atmosphere', 'purpose', 'returnIntent']);
});

const reply = (body: unknown, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => body }) as Response;
test('a link sends one card, no photo, and only this phone can remove it', async () => {
  const b = box(), sent: any[] = []; let up = true;
  const links = createLinks({ url: 'u', key: 'k', getStorage: () => b, random: (n) => new Uint8Array(n).map((_, i) => i * 7), fetch: (async (u: string, o: any) => { if (!up) throw Error('offline'); sent.push([u, JSON.parse(o.body)]); return reply(true); }) as any });
  await links.save(visit('a', { photo: 'secret.jpg' }));
  assert.match(links.find('a')!.id, /^[a-z0-9]{22}$/);
  assert.ok(!JSON.stringify(sent).includes('secret') && !/lat|lng/.test(JSON.stringify(sent)));
  up = false; await assert.rejects(links.remove('a')); assert.equal(links.find('a'), undefined);
  up = true; await links.retryRemovals(); assert.equal(sent.at(-1)[0], 'u/rest/v1/rpc/remove_card'); assert.equal(b.getItem('cafe-links-v1'), '{}');
});
test('link text round-trips and rejects nonsense', () => {
  const id = 'a'.repeat(22);
  assert.deepEqual(readPayload(linkPayload(id, { sticker: 4, sx: 560, sy: 318 })), { id, sticker: 4, sx: 560, sy: 318 });
  assert.deepEqual(readPayload(id), { id }); assert.equal(readPayload('../' + id), null); assert.deepEqual(readPayload(id + '-99-1-1'), { id });
});

const db = new DatabaseSync(new URL('../assets/data/cafes.db', import.meta.url), { readOnly: true });
const ask: Ask = async (sql, params) => db.prepare(sql).all(...params) as any;
test('real cafés near Hindustan Park, closest first', async () => {
  const r = await nearby(ask, { lat: 22.5186, lng: 88.3615 });
  assert.equal(r.length, 10); assert.ok(r.every((c, i) => !i || c.metres! >= r[i - 1].metres!)); assert.ok(r[0].metres! < 200);
  assert.deepEqual(await nearby(ask, { lat: 15, lng: 70 }), []); // open sea
});
test('search finds real places by name and area, however they are typed', async () => {
  assert.match((await search(ask, "flury's park st"))[0].name, /Flurys/);
  assert.match((await search(ask, 'BLUE TOKAI kolkata'))[0].name, /Blue Tokai/i);
  assert.match((await search(ask, 'sienna', { lat: 22.5186, lng: 88.3615 }))[0].area, /Kolkata/);
  assert.deepEqual(await search(ask, '%'), []); assert.deepEqual(await search(ask, "'; drop table cafes"), []);
});
test('every café fits on a card and can be shared', () => {
  const r = db.prepare("select count(*) n, max(length(name)) a, max(length(area)) b, sum(trim(name)='' or trim(area)='') c from cafes").get() as any;
  assert.ok(r.n > 30000 && r.a <= 44 && r.b <= 56 && r.c === 0);
});
test('distances read naturally', () => assert.deepEqual([12, 144, 1840, 23000].map(sayDistance), ['Right here', '140 m', '1.8 km', '23 km']));

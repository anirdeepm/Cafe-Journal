// Share links. Uploads one chosen visit, never the journal and never a photo. Same server as the web app.
import type { KeyValue } from './store.ts';
import { STICKER_NAMES, type Look, type Visit } from './visit.ts';

export const LINKS_KEY = 'cafe-links-v1';
type Link = { id: string; key: string; live?: boolean; removing?: boolean };
type Options = { url: string; key: string; getStorage: () => KeyValue; fetch: typeof fetch; random: (n: number) => Uint8Array };
export type SharedCard = Pick<Visit, 'name' | 'area' | 'day' | 'answers'>;

export const linkPayload = (id: string, l: Look) => [id, l.sticker, l.sx, l.sy].join('-');
export function readPayload(text = ''): ({ id: string } & Partial<Look>) | null {
  const m = text.match(/^([a-z0-9]{22})(?:-(\d{1,2})-(\d{1,3})-(\d{1,3}))?$/);
  if (!m) return null;
  return m[2] && +m[2] < STICKER_NAMES.length ? { id: m[1], sticker: +m[2], sx: +m[3], sy: +m[4] } : { id: m[1] };
}

export function createLinks({ url, key, getStorage, fetch, random }: Options) {
  const token = () => [...random(22)].map((n) => 'abcdefghijklmnopqrstuvwxyz234567'[n & 31]).join('');
  // The key lets only this phone change or remove the card.
  let saved: Record<string, Link> = {};
  function load() {
    try {
      const data = JSON.parse(getStorage().getItem(LINKS_KEY) || '{}');
      if (data && typeof data === 'object' && !Array.isArray(data)) saved = data;
    } catch {}
    return saved;
  }
  function put(visitId: string, link: Link | null) {
    load();
    if (link) saved[visitId] = link;
    else delete saved[visitId];
    try { getStorage().setItem(LINKS_KEY, JSON.stringify(saved)); return true; } catch { return false; }
  }
  async function call(name: string, body: object) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 10000);
    try {
      const r = await fetch(`${url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: abort.signal });
      if (!r.ok) throw Error('Request failed ' + r.status);
      return await r.json();
    } finally { clearTimeout(timer); }
  }
  const own = (id: string): Link | undefined => (Object.hasOwn(load(), id) ? saved[id] : undefined);
  const api = {
    enabled: !!(url && key),
    find(id: string) { const l = own(id); return l && !l.removing && l.live ? l : undefined; },
    // Remembered before sending, so a lost reply can never leave a card nobody can remove.
    async save(v: Visit) {
      if (own(v.id)?.removing) await api.remove(v.id);
      const link = own(v.id) ?? { id: token(), key: token() };
      if (!put(v.id, link)) throw Error('Link could not be remembered');
      await call('save_card', { p_id: link.id, p_key: link.key, p_name: v.name, p_area: v.area, p_day: v.day, p_taste: v.answers.taste, p_atmosphere: v.answers.atmosphere, p_purpose: v.answers.purpose, p_return_intent: v.answers.returnIntent });
      put(v.id, { ...link, live: true });
    },
    // Marked first, and tried again next time the app opens if offline.
    async remove(id: string) {
      const link = own(id);
      if (!link) return;
      put(id, { ...link, removing: true });
      await call('remove_card', { p_id: link.id, p_key: link.key });
      if (own(id)?.id === link.id) put(id, null);
    },
    async retryRemovals() { for (const [id, l] of Object.entries(load())) if (l.removing) await api.remove(id); },
    async open(id: string): Promise<SharedCard | null> {
      const [c] = await call('get_card', { p_id: id });
      return c ? { name: c.name, area: c.area, day: c.day, answers: { taste: c.taste, atmosphere: c.atmosphere, purpose: c.purpose, returnIntent: c.return_intent } } : null;
    },
  };
  return api;
}

// Stored visits, in the same format as the web app (key cafe-visits-v2, version 2). No screens here.
import { isVisit, newId, type Visit } from './visit.ts';

export const VISITS_KEY = 'cafe-visits-v2';
export const ASIDE_PREFIX = 'cafe-visits-v2-unreadable-';
export type KeyValue = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

// Card numbers: oldest is 1, and a number never changes once written.
const hasNumber = (v: Visit) => Number.isInteger(v.number) && v.number! > 0;
function numbered(list: Visit[]) {
  let last = Math.max(0, ...list.filter(hasNumber).map((v) => v.number!));
  const added = new Map(list.filter((v) => !hasNumber(v)).sort((a, b) => a.time - b.time).map((v) => [v, ++last]));
  return list.map((v) => (added.has(v) ? { ...v, number: added.get(v) } : v));
}

export function createStore(getStorage: () => KeyValue) {
  let memory: Visit[] = [];
  let sessionOnly = false;
  const write = (list: Visit[]) => {
    const text = JSON.stringify({ version: 2, visits: list });
    getStorage().setItem(VISITS_KEY, text);
    if (getStorage().getItem(VISITS_KEY) !== text) throw Error('Write not verified');
  };
  function read(): Visit[] {
    const raw = getStorage().getItem(VISITS_KEY);
    if (raw === null) return [];
    let rows: unknown;
    try {
      const data = JSON.parse(raw);
      if (data.version === 2) rows = data.visits;
    } catch {}
    if (Array.isArray(rows) && rows.every(isVisit)) return rows;
    // Keep an exact copy before anything can replace the damaged data.
    const kept = Array.isArray(rows) ? rows.filter(isVisit) : [];
    memory = kept;
    const aside = ASIDE_PREFIX + newId();
    getStorage().setItem(aside, raw);
    if (getStorage().getItem(aside) !== raw) throw Error('Copy not verified');
    write(kept);
    return kept;
  }
  function list() {
    if (!sessionOnly) try { memory = read(); } catch { sessionOnly = true; }
    return numbered(memory).sort((a, b) => b.time - a.time);
  }
  function change(edit: (all: Visit[]) => Visit[]) {
    memory = numbered(edit(list()));
    if (!sessionOnly) try { write(memory); } catch { sessionOnly = true; }
  }
  return {
    list,
    get: (id: string) => list().find((v) => v.id === id),
    upsert(visit: Visit) {
      if (!isVisit(visit)) throw Error('Invalid visit');
      const copy = JSON.parse(JSON.stringify(visit)) as Visit;
      change((all) => [copy, ...all.filter((v) => v.id !== copy.id)]);
    },
    remove(id: string) { change((all) => all.filter((v) => v.id !== id)); },
    isSessionOnly: () => sessionOnly,
    // Original text of anything that could not be read, so it can be sent somewhere safe.
    unreadable() {
      const out: Record<string, string> = {};
      try {
        const s = getStorage();
        for (let i = 0; i < s.length; i++) {
          const k = s.key(i);
          if (k?.startsWith(ASIDE_PREFIX)) out[k] = s.getItem(k) ?? '';
        }
      } catch {}
      return out;
    },
  };
}

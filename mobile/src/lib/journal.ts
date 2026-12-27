// The one place screens read and change the journal: stored visits, the visit being written, and Undo.
import * as Crypto from 'expo-crypto';
import { useSyncExternalStore } from 'react';
import { SUPABASE_KEY, SUPABASE_URL } from '../config';
import { createLinks } from '../core/links';
import { createStore } from '../core/store';
import { isVisit, localDay, newId, type Draft, type Field, type Look, type Source, type Visit } from '../core/visit';
import { sweepPhotos } from './photos';
import { storage } from './storage';

const store = createStore(storage);
export const links = createLinks({ url: SUPABASE_URL, key: SUPABASE_KEY, getStorage: storage, fetch: (...a) => fetch(...a), random: Crypto.getRandomBytes });

type State = { visits: Visit[]; draft: Draft | null; editing: boolean; deleted: Visit | null; sessionOnly: boolean; unreadable: number };
let state: State = { visits: [], draft: null, editing: false, deleted: null, sessionOnly: false, unreadable: 0 };
const watchers = new Set<() => void>();
function set(next: Partial<State>) {
  state = { ...state, ...next };
  watchers.forEach((w) => w());
}
const refresh = (more: Partial<State> = {}) => {
  const visits = store.list();
  set({ visits, sessionOnly: store.isSessionOnly(), unreadable: Object.keys(store.unreadable()).length, ...more });
};
refresh();
sweepPhotos(state.visits.map((v) => v.photo));
if (links.enabled) links.retryRemovals().catch(() => {});

export const useJournal = () => useSyncExternalStore((w) => { watchers.add(w); return () => watchers.delete(w); }, () => state, () => state);
export const journal = {
  now: () => state,
  get: (id: string) => state.visits.find((v) => v.id === id),
  unreadable: () => JSON.stringify(store.unreadable(), null, 1),
  // Keeps the answers when only the café changes.
  setCafe(name: string, area: string, source: Source) {
    const time = Date.now();
    const base: Draft = state.draft ?? { id: newId(), time, day: localDay(time), name, area, source, answers: {} };
    set({ draft: { ...base, name, area, source } });
  },
  answer(field: Field, code: string) { if (state.draft) set({ draft: { ...state.draft, answers: { ...state.draft.answers, [field]: code } } }); },
  setPhoto(photo?: string) { if (state.draft) set({ draft: { ...state.draft, photo } }); },
  edit(v: Visit) { set({ draft: { ...v, answers: { ...v.answers } }, editing: true }); },
  discard() { if (state.draft) set({ draft: null, editing: false }); },
  // Returns the saved visit. Calling it twice saves once, because the draft is gone after the first.
  save(): Visit | null {
    const d = state.draft;
    if (!d || !isVisit(d)) return null;
    store.upsert(d);
    refresh({ draft: null, editing: false, ...(state.editing ? {} : { deleted: null }) });
    return journal.get(d.id) ?? d;
  },
  decorate(id: string, look: Look) { const v = store.get(id); if (v) { store.upsert({ ...v, ...look }); refresh(); } },
  remove(id: string) {
    const v = store.get(id);
    if (!v) return;
    store.remove(id);
    links.remove(id).catch(() => {});
    refresh({ deleted: v });
  },
  undo() { const v = state.deleted; if (v) { store.upsert(v); refresh({ deleted: null }); } return v; },
};

// One short message at a time, shown above the buttons.
let message = { text: '', n: 0 };
const readers = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
export function say(text: string) {
  clearTimeout(timer);
  message = { text, n: message.n + 1 };
  readers.forEach((r) => r());
  if (text) timer = setTimeout(() => say(''), text.length > 60 ? 7000 : 3500);
}
export const useMessage = () => useSyncExternalStore((r) => { readers.add(r); return () => readers.delete(r); }, () => message, () => message);

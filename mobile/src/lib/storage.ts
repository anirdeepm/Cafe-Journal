// Small text values kept on this phone. Backed by SQLite on phones and by the browser on web.
import 'expo-sqlite/localStorage/install';
import type { KeyValue } from '../core/store';

export const storage = (): KeyValue => globalThis.localStorage;
export function flag(key: string, fallback: boolean) {
  try { const v = storage().getItem(key); return v === null ? fallback : v === 'on'; } catch { return fallback; }
}
export function setFlag(key: string, on: boolean) {
  try { storage().setItem(key, on ? 'on' : 'off'); } catch {}
}

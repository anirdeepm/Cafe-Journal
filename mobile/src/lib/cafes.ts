// The café list that ships with the app, and where the phone is. A position is used once to sort that list:
// it is never saved, logged or sent anywhere.
import * as Location from 'expo-location';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Ask, Cafe, Place } from '../core/cafe-query';

// Rename when the file changes, so phones pick up the new list.
export const CAFE_DB = 'cafes-2026-12-16.db';
export const CAFE_SOURCE = 'Overture Maps and Foursquare, Dec 2026';

let open: (db: SQLiteDatabase) => void;
let fail: (e: Error) => void;
const ready = new Promise<SQLiteDatabase>((ok, no) => { open = ok; fail = no; });
ready.catch(() => {});
export const cafesReady = async (db: SQLiteDatabase) => open(db);
export const cafesFailed = (e: Error) => fail(e);
export const ask: Ask = async (sql, params) => (await ready).getAllAsync<Cafe>(sql, params);

export type Position = { ok: true; here: Place; rough: boolean } | { ok: false; why: 'denied' | 'blocked' | 'off' | 'timeout' };
export const alreadyAllowed = async () => (await Location.getForegroundPermissionsAsync()).granted;

export async function whereAmI(): Promise<Position> {
  const p = await Location.requestForegroundPermissionsAsync();
  if (!p.granted) return { ok: false, why: p.canAskAgain ? 'denied' : 'blocked' };
  if (!(await Location.hasServicesEnabledAsync())) return { ok: false, why: 'off' };
  // A fix from the last two minutes is instant and good enough; otherwise wait for a new one.
  const recent = await Location.getLastKnownPositionAsync({ maxAge: 120000, requiredAccuracy: 150 }).catch(() => null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((done) => { timer = setTimeout(() => done(null), 9000); });
  const fix = recent ?? (await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(() => null), late]));
  clearTimeout(timer);
  if (!fix) return { ok: false, why: 'timeout' };
  return { ok: true, here: { lat: fix.coords.latitude, lng: fix.coords.longitude }, rough: (fix.coords.accuracy ?? 0) > 250 };
}

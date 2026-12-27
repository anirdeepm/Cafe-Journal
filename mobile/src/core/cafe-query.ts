// Questions we ask the café list. Plain SQL, so it can be tested without a phone.
export type Cafe = { id: number; name: string; area: string; lat: number; lng: number };
export type Place = { lat: number; lng: number };
export type Found = Cafe & { metres?: number };
export type Ask = (sql: string, params: (string | number)[]) => Promise<Cafe[]>;

export function metresBetween(a: Place, b: Place) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export const sayDistance = (m: number) => (m < 30 ? 'Right here' : m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`);

const COLUMNS = 'select id, name, area, lat, lng from cafes';

export async function nearby(ask: Ask, here: Place, { radius = 1000, limit = 10 } = {}): Promise<Found[]> {
  const dLat = radius / 111000;
  const dLng = dLat / Math.max(0.1, Math.cos((here.lat * Math.PI) / 180));
  const rows = await ask(`${COLUMNS} where lat between ? and ? and lng between ? and ?`, [here.lat - dLat, here.lat + dLat, here.lng - dLng, here.lng + dLng]);
  return rows.map((c) => ({ ...c, metres: metresBetween(here, c) })).filter((c) => c.metres <= radius).sort((a, b) => a.metres - b.metres).slice(0, limit);
}

export const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’.]/g, '');
// Every word must appear in the name or address, so "blue tokai park street" works.
export async function search(ask: Ask, text: string, here?: Place, limit = 25): Promise<Found[]> {
  const words = fold(text).split(/[\s,]+/).filter(Boolean).slice(0, 6);
  if (words.join('').length < 2) return [];
  const like = words.map(() => "find like ? escape '\\'").join(' and ');
  const rows = await ask(`${COLUMNS} where ${like} limit 1500`, words.map((w) => `%${w.replace(/[\\%_]/g, '\\$&')}%`));
  const whole = words.join(' ');
  const rank = (c: Cafe) => { const n = fold(c.name); return n === whole ? 0 : n.startsWith(whole) ? 1 : n.includes(whole) ? 2 : words.some((w) => n.includes(w)) ? 3 : 4; };
  return rows
    .map((c) => ({ ...c, metres: here && metresBetween(here, c), r: rank(c) }))
    .sort((a, b) => a.r - b.r || (a.metres ?? 0) - (b.metres ?? 0) || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map(({ r, ...c }) => c);
}

// What a visit is, and how it reads. No storage and no screens here.
export const QUESTIONS = [
  { field: 'taste', ask: 'How was the coffee or food?', label: 'Taste', options: { okay: 'Okay', good: 'Good', excellent: 'Excellent' } },
  { field: 'atmosphere', ask: 'How did it feel?', label: 'Atmosphere', options: { quiet: 'Quiet', buzzing: 'Buzzing', loud: 'Loud' } },
  { field: 'purpose', ask: 'Best for what?', label: 'Best for', options: { work: 'Work', social: 'Catching up', both: 'Both' } },
  { field: 'returnIntent', ask: 'Would you go back?', label: 'Return visit', options: { no: 'No', maybe: 'Maybe', yes: 'Definitely' } },
] as const;

export type Field = (typeof QUESTIONS)[number]['field'];
export type Answers = Record<Field, string>;
export type Source = 'sample' | 'manual' | 'matched';
export type Look = { sticker: number; sx: number; sy: number };
export type Visit = {
  id: string; name: string; area: string; time: number; day: string; source: Source; answers: Answers;
  number?: number; photo?: string;
} & Partial<Look>;
export type Draft = Omit<Visit, 'answers'> & { answers: Partial<Answers> };

// The database that holds shared cards accepts no more than this.
export const NAME_MAX = 44;
export const AREA_MAX = 56;

export const newId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
const two = (n: number) => String(n).padStart(2, '0');
export const localDay = (time: number) => {
  const d = new Date(time);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dateOf = ({ day }: { day: string }) => {
  const [y, m, d] = day.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
export const answerOf = (v: { answers: Partial<Answers> }, field: Field) => {
  const q = QUESTIONS.find((x) => x.field === field)!;
  return (q.options as Record<string, string>)[v.answers[field] ?? ''] ?? '';
};
export const unanswered = (d: Draft) => QUESTIONS.filter((q) => !d.answers[q.field]).map((q) => q.field);

const hasText = (s: unknown): s is string => typeof s === 'string' && s.trim() !== '';
export function isVisit(v: any): v is Visit {
  return (
    !!v && typeof v.id === 'string' && /^[\w-]+$/.test(v.id) && hasText(v.name) && hasText(v.area) &&
    typeof v.time === 'number' && !Number.isNaN(new Date(v.time).getTime()) &&
    typeof v.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(v.day) && ['sample', 'manual', 'matched'].includes(v.source) &&
    !!v.answers && QUESTIONS.every((q) => typeof v.answers[q.field] === 'string' && Object.hasOwn(q.options, v.answers[q.field]))
  );
}

// Position in this list is the saved sticker number. Append only, never reorder.
export const STICKER_NAMES = ['Mug', 'Star', 'Croissant', 'Cherries', 'Yum', 'Cake', 'Matcha', 'Heart', 'Sun', 'Headphones', 'Beans', 'Cloud'];
export const CARD = { w: 1080, h: 1320 };
const REACH = { x: [161, 919], y: [235, 473] };
export const within = (n: number, [low, high]: number[]) => {
  'worklet';
  return Math.min(high, Math.max(low, Math.round(n)));
};
export const reachX = (n: number) => { 'worklet'; return Math.min(919, Math.max(161, Math.round(n))); };
export const reachY = (n: number) => { 'worklet'; return Math.min(473, Math.max(235, Math.round(n))); };
export function lookOf(v: Partial<Look> & { number?: number }): Look {
  const ok = Number.isInteger(v.sticker) && v.sticker! >= 0 && v.sticker! < STICKER_NAMES.length;
  return {
    sticker: ok ? v.sticker! : (v.number || 1) % STICKER_NAMES.length,
    sx: within(Number.isFinite(v.sx) ? v.sx! : 866, REACH.x),
    sy: within(Number.isFinite(v.sy) ? v.sy! : 411, REACH.y),
  };
}

// The only visit details that leave the app: the picture, the link and the spoken description all use this.
export type CardModel = { name: string; area: string; date: string; photo?: string; rows: { label: string; value: string }[] };
export const cardOf = (v: Visit): CardModel => ({
  name: v.name, area: v.area, date: dateOf(v), photo: v.photo,
  rows: QUESTIONS.map((q) => ({ label: q.label, value: answerOf(v, q.field) })),
});
export const summaryOf = (v: Visit) => {
  const c = cardOf(v);
  return [c.name, c.area, c.date, ...c.rows.map((r) => `${r.label}: ${r.value}`)].join('\n');
};

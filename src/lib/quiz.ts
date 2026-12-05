/**
 * Boat finder (A7): five questions → three catalogue models. Pure scoring,
 * shared by the quiz island and its tests; isomorphic, no imports from the
 * server. Weights are judgement calls documented next to each rule — tune
 * them here, the tests pin the behaviour that matters.
 */

export const QUIZ_QUESTIONS = {
  use: ['day', 'weekend', 'cruising'],
  people: ['few', 'family', 'group'],
  waters: ['lakes', 'coast', 'offshore'],
  size: ['compact', 'mid', 'large', 'xl', 'any'],
  style: ['sport', 'comfort'],
} as const;

export type QuizQuestion = keyof typeof QUIZ_QUESTIONS;
export type QuizAnswers = { [Q in QuizQuestion]: (typeof QUIZ_QUESTIONS)[Q][number] };
export const QUIZ_ORDER = Object.keys(QUIZ_QUESTIONS) as QuizQuestion[];

export interface QuizYacht {
  key: string;
  brand: string;
  lengthM: number;
  cabins: number;
  maxSpeedKn?: number;
  category?: string;
  featured: boolean;
}

const SIZE_BANDS: Record<Exclude<QuizAnswers['size'], 'any'>, [number, number]> = {
  compact: [0, 9],
  mid: [9, 12],
  large: [12, 16],
  xl: [16, Infinity],
};
const SIZE_ORDER = ['compact', 'mid', 'large', 'xl'] as const;

const SPORTY = new Set(['open', 'day', 'runabout', 'grand-tourer']);
const COMFORT = new Set(['flybridge', 'hardtop', 'weekender']);

export function quizScore(y: QuizYacht, a: QuizAnswers): number {
  let s = 0;
  const cat = y.category ?? '';

  // Size matters most when given: in the band +3, next band +1, further −2.
  if (a.size !== 'any') {
    const [min, max] = SIZE_BANDS[a.size];
    const band = SIZE_ORDER.findIndex((k) => y.lengthM >= SIZE_BANDS[k][0] && y.lengthM < SIZE_BANDS[k][1]);
    const wanted = SIZE_ORDER.indexOf(a.size);
    s += y.lengthM >= min && y.lengthM < max ? 3 : Math.abs(band - wanted) === 1 ? 1 : -2;
  }

  // How the boat is used: overnight stays need cabins.
  if (a.use === 'day') s += (SPORTY.has(cat) ? 2 : 0) + (y.cabins <= 1 ? 1 : 0);
  if (a.use === 'weekend') s += (y.cabins >= 1 ? 2 : -2) + (cat === 'weekender' || cat === 'hardtop' || cat === 'grand-tourer' ? 1 : 0);
  if (a.use === 'cruising') s += (y.cabins >= 2 ? 2 : -2) + (cat === 'flybridge' || cat === 'hardtop' ? 2 : 0) + (y.lengthM >= 11 ? 1 : 0);

  // People aboard: length as a proxy for deck space.
  if (a.people === 'few') s += y.lengthM < 11 ? 1 : 0;
  if (a.people === 'family') s += y.lengthM >= 9 ? 1 : -1;
  if (a.people === 'group') s += y.lengthM >= 12 ? 2 : y.lengthM < 9 ? -2 : 0;

  // Waters: lakes favour compact boats, offshore passages bigger ones.
  if (a.waters === 'lakes') s += y.lengthM <= 10 ? 2 : y.lengthM > 13 ? -2 : 0;
  if (a.waters === 'offshore') s += y.lengthM >= 11 ? 2 : y.lengthM < 8.5 ? -2 : 0;

  // Style.
  if (a.style === 'sport') s += (y.maxSpeedKn !== undefined && y.maxSpeedKn >= 35 ? 2 : 0) + (SPORTY.has(cat) ? 1 : 0);
  if (a.style === 'comfort') s += COMFORT.has(cat) ? 2 : 0;

  return s;
}

/** The best three, at most two per brand; ties go to featured models, then to length. */
export function quizRecommend<T extends QuizYacht>(yachts: readonly T[], a: QuizAnswers, count = 3): T[] {
  const ranked = [...yachts].sort(
    (x, y) => quizScore(y, a) - quizScore(x, a) || Number(y.featured) - Number(x.featured) || y.lengthM - x.lengthM,
  );
  const out: T[] = [];
  const perBrand = new Map<string, number>();
  for (const y of ranked) {
    if ((perBrand.get(y.brand) ?? 0) >= 2) continue;
    out.push(y);
    perBrand.set(y.brand, (perBrand.get(y.brand) ?? 0) + 1);
    if (out.length === count) break;
  }
  return out;
}

/** "use: weekend · people: family · …" — for the advisor (English, in the CRM). */
export function quizSummary(a: QuizAnswers): string {
  return QUIZ_ORDER.map((q) => `${q}: ${a[q]}`).join(' · ');
}

import { describe, expect, test } from 'vitest';
import { quizRecommend, quizScore, quizSummary, type QuizAnswers, type QuizYacht } from './quiz';

const y = (key: string, brand: string, lengthM: number, cabins: number, category: string, maxSpeedKn?: number, featured = false): QuizYacht => ({
  key, brand, lengthM, cabins, category, maxSpeedKn, featured,
});

// A slice of the real catalogue.
const CATALOGUE = [
  y('cc-launch-25', 'chris-craft', 7.62, 0, 'day', 40),
  y('saxdor-270', 'saxdor', 8.3, 1, 'open', 42),
  y('parker-920', 'parker', 9.99, 1, 'day', 38, true),
  y('saxdor-400', 'saxdor', 12.2, 2, 'grand-tourer', 45, true),
  y('galeon-420', 'galeon', 12.85, 2, 'flybridge', 30),
  y('galeon-500', 'galeon', 15.65, 3, 'flybridge', 32, true),
  y('de-antonio-d50', 'de-antonio', 15.6, 2, 'weekender', 38, true),
];

const answers = (over: Partial<QuizAnswers>): QuizAnswers => ({ use: 'day', people: 'few', waters: 'coast', size: 'any', style: 'sport', ...over });

describe('boat finder (A7)', () => {
  test('a sporty day boat on lakes for a few people → compact day/open boats first', () => {
    const top = quizRecommend(CATALOGUE, answers({ waters: 'lakes', size: 'compact' })).map((x) => x.key);
    expect(top.slice(0, 2).sort()).toEqual(['cc-launch-25', 'saxdor-270']);
    expect(top).not.toContain('galeon-500');
  });

  test('week-long cruising for a family in comfort, large → flybridges, never a cabin-less day boat', () => {
    const top = quizRecommend(CATALOGUE, answers({ use: 'cruising', people: 'family', waters: 'offshore', size: 'large', style: 'comfort' }));
    expect(top.slice(0, 2).map((x) => x.key).sort()).toEqual(['galeon-420', 'galeon-500']);
    expect(top.map((x) => x.key)).not.toContain('cc-launch-25');
  });

  test('three results, at most two per brand', () => {
    const top = quizRecommend(CATALOGUE, answers({ use: 'cruising', style: 'comfort', size: 'xl' }));
    expect(top).toHaveLength(3);
    const galeons = top.filter((x) => x.brand === 'galeon').length;
    expect(galeons).toBeLessThanOrEqual(2);
  });

  test('weekends aboard need a cabin', () => {
    const noCabin = quizScore(y('a', 'x', 9, 0, 'day'), answers({ use: 'weekend' }));
    const cabin = quizScore(y('b', 'x', 9, 1, 'weekender'), answers({ use: 'weekend' }));
    expect(cabin).toBeGreaterThan(noCabin);
  });

  test('summary for the advisor lists every answer in order', () => {
    expect(quizSummary(answers({}))).toBe('use: day · people: few · waters: coast · size: any · style: sport');
  });
});

test('every question and option has a text in every language', async () => {
  const { quizStrings } = await import('./quiz-strings');
  const { QUIZ_QUESTIONS, QUIZ_ORDER } = await import('./quiz');
  for (const [lang, s] of Object.entries(quizStrings)) {
    for (const q of QUIZ_ORDER) {
      expect(s.questions[q].title.trim(), `${lang} ${q}`).not.toBe('');
      for (const option of QUIZ_QUESTIONS[q]) {
        expect(((s.questions[q].options as Record<string, string>)[option] ?? '').trim(), `${lang} ${q}.${option}`).not.toBe('');
      }
    }
  }
});

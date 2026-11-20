import { describe, expect, test } from 'vitest';
import { cabinCount, formatPrice, metresToFeet } from './format';

describe('formatPrice', () => {
  test('formats EUR for en with grouping and no decimals', () => {
    expect(formatPrice(535975, 'EUR', 'en')).toBe('€535,975');
  });

  test('formats GBP for en', () => {
    expect(formatPrice(499950, 'GBP', 'en')).toBe('£499,950');
  });

  test('uses locale grouping and symbol placement for pl', () => {
    expect(formatPrice(604652, 'EUR', 'pl').replace(/\s/g, ' ')).toBe('604 652 €');
  });
});

describe('metresToFeet', () => {
  test('rounds to feet and inches', () => {
    expect(metresToFeet(15.65)).toBe('51′4″');
  });
});

describe('cabinCount', () => {
  test('declines by number in every language', () => {
    expect([1, 2, 5].map((n) => cabinCount(n, 'en'))).toEqual(['1 cabin', '2 cabins', '5 cabins']);
    expect([1, 2, 5, 22].map((n) => cabinCount(n, 'pl'))).toEqual(['1 kabina', '2 kabiny', '5 kabin', '22 kabiny']);
    expect([1, 3].map((n) => cabinCount(n, 'es'))).toEqual(['1 cabina', '3 cabinas']);
    expect([1, 3].map((n) => cabinCount(n, 'it'))).toEqual(['1 cabina', '3 cabine']);
  });
});

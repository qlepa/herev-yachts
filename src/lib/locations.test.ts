import { describe, expect, test } from 'vitest';
import { countriesOf, isPinned, locations } from './locations';

describe('locations.json (docs/kontrakt-locations.md)', () => {
  test('parses against the contract — importing the module would fail the build otherwise', () => {
    expect(locations.length).toBeGreaterThan(0);
  });

  test('a dealer appears under its own country first, then the ones it serves; no country twice', () => {
    for (const l of locations) {
      const all = countriesOf(l);
      expect(all[0]).toBe(l.country);
      expect(new Set(all).size, l.id).toBe(all.length);
    }
  });

  test('pinned means both coordinates', () => {
    for (const l of locations) expect(isPinned(l), l.id).toBe(l.lat !== undefined && l.lng !== undefined);
  });
});

describe('figures from the data (A1)', () => {
  test('atLeast floors to the ten, small numbers stay exact', async () => {
    const { atLeast } = await import('./locations');
    expect(atLeast(436)).toBe('430+');
    expect(atLeast(84)).toBe('80+');
    expect(atLeast(16)).toBe('16');
  });

  test('labels agree with the number in Polish', async () => {
    const { statLabel } = await import('./network-strings');
    expect(statLabel('pl', 'countries', 84)).toBe('KRAJE');
    expect(statLabel('pl', 'countries', 85)).toBe('KRAJÓW');
    expect(statLabel('pl', 'brands', 5)).toBe('MAREK');
    expect(statLabel('en', 'countries', 1)).toBe('COUNTRY');
  });
});

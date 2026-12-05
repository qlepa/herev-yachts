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

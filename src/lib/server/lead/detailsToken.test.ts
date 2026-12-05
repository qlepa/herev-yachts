import { describe, expect, test } from 'vitest';
import { signDetailsToken, verifyDetailsToken } from './detailsToken';

const payload = { dealId: 42, name: 'Ann', contact: 'ann@example.com', lang: 'en' as const };
const NOW = Date.parse('2026-12-05T12:00:00Z');

describe('step-2 token', () => {
  test('round-trips within two hours', () => {
    const token = signDetailsToken(payload, 'secret', NOW);
    expect(verifyDetailsToken(token, 'secret', NOW + 60_000)).toMatchObject(payload);
  });

  test('rejected when expired, signed with another secret or tampered with', () => {
    const token = signDetailsToken(payload, 'secret', NOW);
    expect(verifyDetailsToken(token, 'secret', NOW + 2 * 60 * 60_000 + 1)).toBeUndefined();
    expect(verifyDetailsToken(token, 'other', NOW)).toBeUndefined();
    const [, sig] = token.split('.');
    const forged = `${Buffer.from(JSON.stringify({ ...payload, dealId: 7, exp: NOW + 1e9 })).toString('base64url')}.${sig}`;
    expect(verifyDetailsToken(forged, 'secret', NOW)).toBeUndefined();
    expect(verifyDetailsToken('garbage', 'secret', NOW)).toBeUndefined();
  });
});

import { afterEach, describe, expect, test, vi } from 'vitest';
import { isAuthorized, runChecks } from './run';

afterEach(() => vi.useRealTimers());

describe('runChecks', () => {
  test('a failing non-critical check keeps the report green', async () => {
    const report = await runChecks({
      a: { critical: true, run: async () => ({ ok: true, detail: 'fine' }) },
      b: { critical: false, run: async () => ({ ok: false, detail: 'meh' }) },
    });
    expect(report.ok).toBe(true);
    expect(report.checks.b).toMatchObject({ ok: false, critical: false, detail: 'meh' });
    expect(report.checks.a.ms).toBeGreaterThanOrEqual(0);
  });

  test('a throwing critical check fails the report with its message, others still run', async () => {
    const other = vi.fn(async () => ({ ok: true, detail: 'fine' }));
    const report = await runChecks({
      boom: { critical: true, run: async () => Promise.reject(new Error('Pipedrive /users/me HTTP 401')) },
      other: { critical: true, run: other },
    });
    expect(report.ok).toBe(false);
    expect(report.checks.boom).toMatchObject({ ok: false, detail: 'Pipedrive /users/me HTTP 401' });
    expect(other).toHaveBeenCalled();
  });

  test('a hanging check times out instead of hanging the endpoint', async () => {
    vi.useFakeTimers();
    const pending = runChecks({ slow: { critical: true, run: () => new Promise(() => {}) } }, 100);
    await vi.advanceTimersByTimeAsync(100);
    const report = await pending;
    expect(report).toMatchObject({ ok: false, checks: { slow: { ok: false, detail: 'timeout after 100 ms' } } });
  });
});

describe('isAuthorized', () => {
  test('only the exact key opens the endpoint; no configured key = closed', () => {
    expect(isAuthorized('k3y', 'k3y')).toBe(true);
    expect(isAuthorized('k3y ', 'k3y')).toBe(false);
    expect(isAuthorized(null, 'k3y')).toBe(false);
    expect(isAuthorized('', '')).toBe(false);
    expect(isAuthorized('anything', undefined)).toBe(false);
  });
});

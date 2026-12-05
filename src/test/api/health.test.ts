import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { APIContext } from 'astro';
import { GET } from '../../pages/api/health';
import { loadQuery } from '../../lib/server/cms/client';
import { loadNotificationRecipients } from '../../lib/server/cms/notificationRecipients';
import { DEAL_FIELD_NAMES } from '../../lib/server/lead/pipedrive';
import { fakeFetch, json } from '../fakeFetch';

/**
 * The endpoint as deployed: real probes and the real dealers collection,
 * only the network and Sanity faked. Probe logic lives in health/*.test.ts.
 */
vi.mock('../../lib/server/cms/client', () => ({ loadQuery: vi.fn() }));
vi.mock('../../lib/server/cms/notificationRecipients', () => ({ loadNotificationRecipients: vi.fn() }));

const SECRETS: Record<string, string> = {
  HEALTH_KEY: 'health-key-123',
  PUBLIC_SANITY_PROJECT_ID: 'proj',
  PUBLIC_SANITY_DATASET: 'production',
  SANITY_API_READ_TOKEN: 'sanity-token-456',
  PUBLIC_MAPBOX_TOKEN: 'pk.mapbox-789',
  PUBLIC_TURNSTILE_SITE_KEY: 'site-key',
  TURNSTILE_SECRET_KEY: 'turnstile-secret-abc',
  PIPEDRIVE_API_TOKEN: 'pipedrive-token-def',
  RESEND_API_KEY: 're_resend-key-ghi',
  LEAD_FROM_EMAIL: 'Herev <leads@herev.com>',
  LEAD_FALLBACK_EMAIL: 'fallback@herev.com',
  LEAD_DETAILS_SECRET: 'details-secret',
};
/** Flags that are legitimately unset in production. */
// PUBLIC_GA4_ID: unset = no analytics (the banner offers only "viewed yachts"), the site works fully (P5, P19).
// BREVO_*: newsletter is optional — without it the form is simply not rendered (A9).
const OPTIONAL = new Set(['SANITY_PREVIEW', 'PUBLIC_INDEXING_ENABLED', 'HEALTH_KEY', 'PUBLIC_GA4_ID', 'BREVO_API_KEY', 'BREVO_NEWSLETTER_LISTS', 'BREVO_DOI_TEMPLATES']);

function get(headers: Record<string, string> = { 'x-health-key': SECRETS.HEALTH_KEY }) {
  const request = new Request('https://herev.com/api/health', { headers });
  return GET({ request } as APIContext) as Promise<Response>;
}

function healthyIntegrations() {
  const dealerField = { name: 'Dealer', options: [{ label: 'Herev Marine' }] };
  return fakeFetch({
    'api.pipedrive.com/v1/users/me': () => json({ success: true, data: { id: 1 } }),
    'api.pipedrive.com/v1/dealFields': () =>
      json({
        success: true,
        data: Object.values(DEAL_FIELD_NAMES).map((name) => (name === 'Dealer' ? dealerField : { name })),
      }),
    'api.resend.com/domains': () => json({ data: [{ name: 'herev.com', status: 'verified' }] }),
    'challenges.cloudflare.com/turnstile/v0/siteverify': () =>
      json({ success: false, 'error-codes': ['invalid-input-response'] }),
    'api.mapbox.com/tokens/v2': () => json({ code: 'TokenValid' }),
  });
}

beforeEach(() => {
  for (const [name, value] of Object.entries(SECRETS)) vi.stubEnv(name, value);
  vi.mocked(loadQuery).mockImplementation(async (_q, params) => (params as { ids: string[] }).ids);
  vi.mocked(loadNotificationRecipients).mockResolvedValue(['ops@herev.com']);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe('GET /api/health', () => {
  test('all integrations healthy → 200, every probe green, nothing cached', async () => {
    vi.stubGlobal('fetch', healthyIntegrations().fetchFn);
    const res = await get();
    const report = await res.json();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(Object.keys(report.checks).sort()).toEqual(
      ['env', 'mapbox', 'pipedrive', 'pipedriveFields', 'recipients', 'resend', 'sanity', 'turnstile'].sort(),
    );
    expect(Object.entries(report.checks).filter(([, c]) => !(c as { ok: boolean }).ok)).toEqual([]);
    // The real dealers collection is checked against the Dealer field options.
    expect(report.checks.pipedriveFields.detail).toMatch(/1 dealer option/);
  });

  test('no key, wrong key or no HEALTH_KEY configured → 404 and no probe runs', async () => {
    const { fetchFn, calls } = healthyIntegrations();
    vi.stubGlobal('fetch', fetchFn);
    expect((await get({})).status).toBe(404);
    expect((await get({ 'x-health-key': 'guess' })).status).toBe(404);
    vi.stubEnv('HEALTH_KEY', '');
    expect((await get({ 'x-health-key': '' })).status).toBe(404);
    expect(calls).toHaveLength(0);
    expect(loadQuery).not.toHaveBeenCalled();
  });

  test('a critical failure → 503; a non-critical one stays 200 but is reported', async () => {
    vi.stubGlobal(
      'fetch',
      fakeFetch({
        'api.pipedrive.com/v1/users/me': () => json({ success: false }, 401),
        'api.pipedrive.com/v1/dealFields': () => json({ success: false }, 401),
        'api.resend.com/domains': () => json({ data: [{ name: 'herev.com', status: 'verified' }] }),
        'challenges.cloudflare.com/turnstile/v0/siteverify': () =>
          json({ success: false, 'error-codes': ['invalid-input-response'] }),
        'api.mapbox.com/tokens/v2': () => json({ code: 'TokenValid' }),
      }).fetchFn,
    );
    const res = await get();
    expect(res.status).toBe(503);
    expect((await res.json()).checks.pipedrive).toMatchObject({ ok: false, critical: true });

    vi.stubGlobal('fetch', healthyIntegrations().fetchFn);
    vi.mocked(loadNotificationRecipients).mockResolvedValue([]);
    const degraded = await get();
    expect(degraded.status).toBe(200);
    expect((await degraded.json()).checks.recipients).toMatchObject({ ok: false, critical: false });
  });

  test('Sanity unreachable is a failed check, not a crashed endpoint', async () => {
    vi.stubGlobal('fetch', healthyIntegrations().fetchFn);
    vi.mocked(loadQuery).mockRejectedValue(new Error('Sanity 503'));
    const res = await get();
    expect(res.status).toBe(503);
    expect((await res.json()).checks.sanity).toMatchObject({ ok: false, detail: 'Sanity 503' });
  });

  test('every production variable from .env.example is probed by name', async () => {
    const documented = readFileSync(path.resolve(import.meta.dirname, '../../../.env.example'), 'utf8')
      .split('\n')
      .map((l) => l.match(/^([A-Z][A-Z0-9_]+)=/)?.[1])
      .filter((v): v is string => Boolean(v) && !OPTIONAL.has(v as string));
    expect(documented.length).toBeGreaterThan(5);
    for (const name of documented) {
      vi.stubGlobal('fetch', healthyIntegrations().fetchFn);
      vi.stubEnv(name, '');
      const report = await (await get()).json();
      expect(report.checks.env.detail, name).toContain(name);
      vi.stubEnv(name, SECRETS[name] ?? 'x');
    }
  });

  test('no secret value ever appears in the response, healthy or failing', async () => {
    const values = Object.entries(SECRETS)
      .filter(([name]) => !name.startsWith('PUBLIC_') && name !== 'LEAD_FROM_EMAIL')
      .map(([, v]) => v);
    vi.stubGlobal('fetch', healthyIntegrations().fetchFn);
    const healthy = await (await get()).text();
    vi.stubGlobal('fetch', fakeFetch({}).fetchFn); // every integration answers 404
    const failing = await (await get()).text();
    for (const value of [...values, 'ops@herev.com']) {
      expect(healthy).not.toContain(value);
      expect(failing).not.toContain(value);
    }
  });
});

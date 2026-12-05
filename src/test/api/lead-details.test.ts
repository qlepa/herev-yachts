import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { APIContext } from 'astro';
import { POST as postLead } from '../../pages/api/lead';
import { POST as postDetails } from '../../pages/api/lead-details';
import { resetDedupe } from '../../lib/server/lead/handler';
import { resetDealFieldsCache } from '../../lib/server/lead/pipedrive';
import { loadNotificationRecipients } from '../../lib/server/cms/notificationRecipients';
import { fakeFetch, json } from '../fakeFetch';

/**
 * Step 2 as deployed (P17): the token from POST /api/lead lets
 * POST /api/lead-details add the visitor's answers to the same deal.
 */
vi.mock('../../lib/server/cms/notificationRecipients', () => ({ loadNotificationRecipients: vi.fn() }));

const lead = {
  lang: 'en',
  source: 'yacht',
  name: 'Jane Doe',
  email: 'jane@example.com',
  model: 'Galeon 500 Fly',
  brand: 'galeon',
  consent: true,
  consentText: 'I agree.',
  intent: 'viewing',
  turnstileToken: 'tok',
};

const call = (handler: typeof postLead, path: string, payload: unknown) =>
  handler({
    request: new Request(`https://herev.com${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
    clientAddress: '10.0.0.1',
  } as APIContext) as Promise<Response>;

const dealFields = [{ key: 'f_budget', name: 'Budget', field_type: 'varchar' }];

function integrations() {
  return fakeFetch({
    'challenges.cloudflare.com/turnstile/v0/siteverify': () => json({ success: true }),
    'api.pipedrive.com/v1/dealFields': () => json({ success: true, data: dealFields }),
    'api.pipedrive.com/v1/persons/search': () => json({ success: true, data: { items: [] } }),
    'api.pipedrive.com/v1/persons': () => json({ success: true, data: { id: 5 } }),
    'api.pipedrive.com/v1/deals': () => json({ success: true, data: { id: 501 } }),
    'api.pipedrive.com/v1/notes': () => json({ success: true, data: { id: 1 } }),
    'api.resend.com/emails': () => json({ id: 'msg' }),
  });
}

beforeEach(() => {
  resetDedupe();
  resetDealFieldsCache();
  vi.mocked(loadNotificationRecipients).mockResolvedValue(['ops@herev.com']);
  vi.stubEnv('PROD', true);
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'ts-secret');
  vi.stubEnv('PIPEDRIVE_API_TOKEN', 'pd-token');
  vi.stubEnv('RESEND_API_KEY', 're-key');
  vi.stubEnv('LEAD_FROM_EMAIL', 'Herev <leads@herev.com>');
  vi.stubEnv('LEAD_DETAILS_SECRET', 'details-secret');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/lead-details', () => {
  test('lead → token → answers on the same deal (custom field where it exists, note with everything)', async () => {
    const { fetchFn, calls } = integrations();
    vi.stubGlobal('fetch', fetchFn);

    const res = await call(postLead, '/api/lead', lead);
    const { detailsToken } = (await res.json()) as { detailsToken: string };
    expect(detailsToken).toEqual(expect.any(String));

    const details = await call(postDetails, '/api/lead-details', { token: detailsToken, budget: '1to3m', timeline: 'lt3m' });
    expect(details.status).toBe(200);
    const put = calls.find((c) => c.method === 'PUT');
    expect(put?.url.pathname).toBe('/v1/deals/501');
    expect(put?.body).toEqual({ f_budget: '€1m–3m' });
    const note = calls.filter((c) => c.url.pathname === '/v1/notes').at(-1);
    expect(note?.body).toMatchObject({ deal_id: 501, content: expect.stringContaining('Purchase timeline: Within 3 months') });
  });

  test('without LEAD_DETAILS_SECRET: no token from the lead, and details are refused', async () => {
    vi.stubEnv('LEAD_DETAILS_SECRET', '');
    vi.stubGlobal('fetch', integrations().fetchFn);
    const res = await call(postLead, '/api/lead', lead);
    await expect(res.json()).resolves.toEqual({ ok: true });
    const details = await call(postDetails, '/api/lead-details', { token: 'x'.repeat(30), budget: '1to3m' });
    expect(details.status).toBe(400);
  });
});

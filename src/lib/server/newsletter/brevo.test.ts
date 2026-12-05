import { describe, expect, test, vi } from 'vitest';
import { handleNewsletter, type NewsletterDeps } from './handler';
import { parseIdMap, subscribeDoubleOptIn } from './brevo';
import { fakeFetch, json } from '../../../test/fakeFetch';

const config = { apiKey: 'brevo-key', lists: { en: 3, pl: 4 }, templates: { en: 11, pl: 12 } };

describe('Brevo double opt-in (A9)', () => {
  test('id maps from env: "en:3, pl:4" — malformed parts skipped', () => {
    expect(parseIdMap('en:3, pl:4,es:x,:5,it')).toEqual({ en: 3, pl: 4 });
    expect(parseIdMap(undefined)).toEqual({});
  });

  test("posts the language's list and template with the confirmation page as redirect", async () => {
    const { fetchFn, calls } = fakeFetch({ 'api.brevo.com/v3/contacts/doubleOptinConfirmation': () => json({}, 201) });
    await subscribeDoubleOptIn('ann@example.com', 'pl', 'https://herev.com/pl/newsletter/confirmed/', { ...config, fetchFn });
    expect(calls[0]!.headers['api-key']).toBe('brevo-key');
    expect(calls[0]!.body).toEqual({
      email: 'ann@example.com',
      includeListIds: [4],
      templateId: 12,
      redirectionUrl: 'https://herev.com/pl/newsletter/confirmed/',
    });
  });

  test('an error carries Brevo code and message; a language without a list fails before any call', async () => {
    const { fetchFn, calls } = fakeFetch({
      'api.brevo.com/v3/contacts/doubleOptinConfirmation': () => json({ code: 'invalid_parameter', message: 'templateId is not a DOI template' }, 400),
    });
    await expect(subscribeDoubleOptIn('a@b.co', 'en', 'https://x', { ...config, fetchFn })).rejects.toThrow('Brevo 400: invalid_parameter templateId is not a DOI template');
    await expect(subscribeDoubleOptIn('a@b.co', 'it', 'https://x', { ...config, fetchFn })).rejects.toThrow('no list or template configured for "it"');
    expect(calls).toHaveLength(1);
  });
});

describe('handleNewsletter', () => {
  const body = { email: 'ann@example.com', lang: 'en', source: 'footer', consent: true, consentText: 'I agree.', turnstileToken: 'tok' };
  const deps = (over: Partial<NewsletterDeps> = {}): NewsletterDeps => ({
    configured: true,
    verifyTurnstile: vi.fn(async () => true),
    subscribe: vi.fn(async () => {}),
    log: { error: vi.fn(), warn: vi.fn() },
    ...over,
  });

  test('valid sign-up → Brevo with e-mail and language', async () => {
    const d = deps();
    expect(await handleNewsletter(body, d)).toEqual({ status: 200, body: { ok: true } });
    expect(d.subscribe).toHaveBeenCalledWith('ann@example.com', 'en');
  });

  test('not configured, failed Turnstile, missing consent, Brevo down', async () => {
    expect((await handleNewsletter(body, deps({ configured: false }))).status).toBe(503);
    expect((await handleNewsletter(body, deps({ verifyTurnstile: vi.fn(async () => false) }))).body).toEqual({ ok: false, error: 'turnstile' });
    expect(await handleNewsletter({ ...body, consent: false }, deps())).toEqual({ status: 400, body: { ok: false, error: 'validation', fields: ['consent'] } });
    const down = deps({ subscribe: vi.fn(async () => Promise.reject(new Error('Brevo 500'))) });
    expect((await handleNewsletter(body, down)).status).toBe(502);
    expect(down.log.error).toHaveBeenCalledWith(expect.stringContaining('Brevo 500'));
  });
});

import { describe, expect, test, vi } from 'vitest';
import { fakeFetch, json } from '../../../test/fakeFetch';
import { DEAL_FIELD_NAMES } from '../lead/pipedrive';
import {
  checkEnv,
  checkMapbox,
  checkPipedrive,
  checkPipedriveFields,
  checkRecipients,
  checkResend,
  checkSanity,
  checkTurnstile,
  senderDomain,
} from './checks';

describe('checkEnv', () => {
  test('names the missing and blank variables, never a value', () => {
    const result = checkEnv({ A: 'secret-a', B: undefined, C: '  ' });
    expect(result).toEqual({ ok: false, detail: 'missing: B, C' });
    expect(checkEnv({ A: 'secret-a' })).toEqual({ ok: true, detail: '1 variables set' });
  });
});

describe('checkSanity', () => {
  test('lists the documents the published dataset lacks', async () => {
    const query = vi.fn(async () => ['siteSettings', 'uiStrings-en']);
    await expect(checkSanity(['siteSettings', 'homePage', 'uiStrings-en'], query)).resolves.toEqual({
      ok: false,
      detail: 'missing documents: homePage',
    });
    expect(query).toHaveBeenCalledWith('*[_id in $ids]._id', { ids: ['siteSettings', 'homePage', 'uiStrings-en'] });
  });

  test('all present = ok', async () => {
    await expect(checkSanity(['a', 'b'], async () => ['b', 'a'])).resolves.toMatchObject({ ok: true });
  });
});

describe('checkRecipients', () => {
  test('counts addresses without revealing them', async () => {
    const result = await checkRecipients(async () => ['ops@herev.com', 'sales@herev.com']);
    expect(result).toEqual({ ok: true, detail: '2 address(es)' });
  });

  test('an empty list fails — the fallback address is a safety net, not the plan', async () => {
    await expect(checkRecipients(async () => [])).resolves.toMatchObject({ ok: false });
  });
});

describe('checkPipedrive', () => {
  test('token accepted by /users/me', async () => {
    const { fetchFn, calls } = fakeFetch({ 'api.pipedrive.com/v1/users/me': () => json({ success: true, data: { id: 1 } }) });
    await expect(checkPipedrive('pd-token', fetchFn)).resolves.toEqual({ ok: true, detail: 'token accepted' });
    expect(calls[0].url.searchParams.get('api_token')).toBe('pd-token');
  });

  test('a rejected token throws a message without the token (the URL carries it)', async () => {
    const { fetchFn } = fakeFetch({ 'api.pipedrive.com/v1/users/me': () => json({ success: false }, 401) });
    await expect(checkPipedrive('pd-token', fetchFn)).rejects.toThrow('Pipedrive /users/me HTTP 401');
    await expect(checkPipedrive('pd-token', fetchFn)).rejects.not.toThrow(/pd-token/);
  });

  test('no token = not set, no request', async () => {
    const { fetchFn, calls } = fakeFetch({});
    await expect(checkPipedrive(undefined, fetchFn)).resolves.toEqual({ ok: false, detail: 'PIPEDRIVE_API_TOKEN is not set' });
    expect(calls).toHaveLength(0);
  });
});

describe('checkPipedriveFields', () => {
  const allFields = Object.values(DEAL_FIELD_NAMES).map((name) => ({ name }));

  test('every contract field present and every dealer label offered verbatim = ok', async () => {
    const fields = allFields.map((f) => (f.name === 'Dealer' ? { ...f, options: [{ label: 'Herev Marine' }] } : f));
    const { fetchFn } = fakeFetch({ 'api.pipedrive.com/v1/dealFields': () => json({ success: true, data: fields }) });
    await expect(checkPipedriveFields('t', ['Herev Marine'], fetchFn)).resolves.toMatchObject({ ok: true });
  });

  test('reports missing fields and dealer options that differ by a single character', async () => {
    const fields = allFields
      .filter((f) => f.name !== 'Financing')
      .map((f) => (f.name === 'Dealer' ? { ...f, options: [{ label: 'Herev marine' }] } : f));
    const { fetchFn } = fakeFetch({ 'api.pipedrive.com/v1/dealFields': () => json({ success: true, data: fields }) });
    await expect(checkPipedriveFields('t', ['Herev Marine'], fetchFn)).resolves.toEqual({
      ok: false,
      detail: 'missing deal fields: Financing; "Dealer" lacks options: Herev Marine',
    });
  });
});

describe('checkResend', () => {
  const from = 'Herev <leads@herev.com>';

  test('sender domain verified = ok', async () => {
    const { fetchFn, calls } = fakeFetch({
      'api.resend.com/domains': () => json({ data: [{ name: 'herev.com', status: 'verified' }] }),
    });
    await expect(checkResend('re-key', from, fetchFn)).resolves.toEqual({ ok: true, detail: 'sender domain herev.com: verified' });
    expect(calls[0].headers.authorization).toBe('Bearer re-key');
  });

  test('pending or absent domain fails (confirmations to enquirers would bounce)', async () => {
    const pending = fakeFetch({ 'api.resend.com/domains': () => json({ data: [{ name: 'herev.com', status: 'pending' }] }) });
    await expect(checkResend('k', from, pending.fetchFn)).resolves.toEqual({ ok: false, detail: 'sender domain herev.com: pending' });
    const testSender = fakeFetch({ 'api.resend.com/domains': () => json({ data: [] }) });
    await expect(checkResend('k', 'onboarding@resend.dev', testSender.fetchFn)).resolves.toEqual({
      ok: false,
      detail: 'sender domain resend.dev: not added',
    });
  });

  test('a sending-only key is valid even though it cannot list domains', async () => {
    const { fetchFn } = fakeFetch({ 'api.resend.com/domains': () => json({ name: 'restricted_api_key' }, 401) });
    await expect(checkResend('k', from, fetchFn)).resolves.toMatchObject({ ok: true });
  });

  test('an invalid key throws', async () => {
    const { fetchFn } = fakeFetch({ 'api.resend.com/domains': () => json({ name: 'validation_error', message: 'API key is invalid' }, 400) });
    await expect(checkResend('k', from, fetchFn)).rejects.toThrow('Resend /domains HTTP 400');
  });

  test('senderDomain handles both address forms', () => {
    expect(senderDomain('Herev <Leads@Herev.com>')).toBe('herev.com');
    expect(senderDomain('leads@herev.com')).toBe('herev.com');
  });
});

describe('checkTurnstile', () => {
  test('a valid secret is told the dummy token is invalid', async () => {
    const { fetchFn, calls } = fakeFetch({
      'challenges.cloudflare.com/turnstile/v0/siteverify': () =>
        json({ success: false, 'error-codes': ['invalid-input-response'] }),
    });
    await expect(checkTurnstile('real-secret', fetchFn)).resolves.toEqual({ ok: true, detail: 'secret accepted' });
    expect(calls[0].body).toEqual({ secret: 'real-secret', response: 'health-check' });
  });

  test('a wrong secret fails', async () => {
    const { fetchFn } = fakeFetch({
      'challenges.cloudflare.com/turnstile/v0/siteverify': () => json({ success: false, 'error-codes': ['invalid-input-secret'] }),
    });
    await expect(checkTurnstile('wrong', fetchFn)).resolves.toEqual({ ok: false, detail: 'secret rejected' });
  });

  test('Cloudflare test secrets fail without a request — production would accept every bot', async () => {
    const { fetchFn, calls } = fakeFetch({});
    for (const secret of ['1x0000000000000000000000000000000AA', '2x0000000000000000000000000000000AA']) {
      await expect(checkTurnstile(secret, fetchFn)).resolves.toMatchObject({ ok: false });
    }
    expect(calls).toHaveLength(0);
  });
});

describe('checkMapbox', () => {
  test('sends the site origin as Referer (URL-restricted token)', async () => {
    const { fetchFn, calls } = fakeFetch({ 'api.mapbox.com/tokens/v2': () => json({ code: 'TokenValid' }) });
    await expect(checkMapbox('pk.x', 'https://herev.com', fetchFn)).resolves.toEqual({ ok: true, detail: 'TokenValid' });
    expect(calls[0].headers.referer).toBe('https://herev.com/');
  });

  test('any other code fails with the code as detail', async () => {
    const { fetchFn } = fakeFetch({ 'api.mapbox.com/tokens/v2': () => json({ code: 'TokenExpired' }, 401) });
    await expect(checkMapbox('pk.x', 'https://herev.com', fetchFn)).resolves.toEqual({ ok: false, detail: 'TokenExpired' });
  });
});

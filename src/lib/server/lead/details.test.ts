import { describe, expect, test, vi } from 'vitest';
import { detailsFieldValues, handleLeadDetails, type DetailsDeps } from './details';
import { signDetailsToken } from './detailsToken';

const NOW = Date.parse('2026-12-05T12:00:00Z');
const token = (dealId: number | null) => signDetailsToken({ dealId, name: 'Ann', contact: 'ann@example.com', lang: 'en' }, 's3cret', NOW);

function deps(overrides: Partial<DetailsDeps> = {}): DetailsDeps {
  return {
    secret: 's3cret',
    addDealDetails: vi.fn(async () => {}),
    loadRecipients: vi.fn(async () => ['team@herev.com']),
    sendMail: vi.fn(async () => {}),
    fallbackEmail: 'fallback@herev.com',
    log: { error: vi.fn(), warn: vi.fn() },
    now: () => NOW,
    ...overrides,
  };
}

const answers = { country: 'PL', timeline: '3to12m', budget: '500kto1m', tradeIn: true, tradeInBoat: 'Bayliner 285' };

describe('handleLeadDetails', () => {
  test('answers go onto the deal named by the token, with English labels', async () => {
    const d = deps();
    const res = await handleLeadDetails({ token: token(42), ...answers }, d);
    expect(res).toEqual({ status: 200, body: { ok: true } });
    expect(d.addDealDetails).toHaveBeenCalledWith(42, {
      Country: 'PL',
      'Purchase timeline': '3–12 months',
      Budget: '€500k–1m',
      'Trade-in': 'Yes — Bayliner 285',
    });
    expect(d.sendMail).not.toHaveBeenCalled();
  });

  test('no deal (CRM failed at step 1) or the CRM failing now → the team gets an e-mail', async () => {
    const d1 = deps();
    expect((await handleLeadDetails({ token: token(null), timeline: 'lt3m' }, d1)).status).toBe(200);
    expect(d1.addDealDetails).not.toHaveBeenCalled();
    expect(d1.sendMail).toHaveBeenCalledWith(expect.objectContaining({ to: ['team@herev.com'], subject: 'Lead details: Ann' }));

    const d2 = deps({ addDealDetails: vi.fn(async () => Promise.reject(new Error('Pipedrive 500'))) });
    expect((await handleLeadDetails({ token: token(42), tradeIn: false }, d2)).status).toBe(200);
    expect(d2.sendMail).toHaveBeenCalledWith(expect.objectContaining({ text: expect.stringContaining('Pipedrive 500') }));
  });

  test('both failing → 502 and the details in the error log', async () => {
    const d = deps({
      addDealDetails: vi.fn(async () => Promise.reject(new Error('crm'))),
      sendMail: vi.fn(async () => Promise.reject(new Error('mail'))),
    });
    expect(await handleLeadDetails({ token: token(42), budget: 'gt3m' }, d)).toEqual({ status: 502, body: { ok: false, error: 'delivery' } });
    expect(d.log.error).toHaveBeenCalledWith(expect.stringContaining('Over €3m'));
  });

  test('bad token, no secret, empty or invalid answers → 400 and nothing written', async () => {
    const d = deps();
    expect((await handleLeadDetails({ token: 'x'.repeat(20), budget: 'gt3m' }, d)).body).toEqual({ ok: false, error: 'token' });
    expect((await handleLeadDetails({ token: token(42), budget: 'gt3m' }, deps({ secret: undefined }))).body).toEqual({ ok: false, error: 'token' });
    expect((await handleLeadDetails({ token: token(42) }, d)).body).toEqual({ ok: false, error: 'validation' });
    expect((await handleLeadDetails({ token: token(42), budget: 'lots' }, d)).body).toEqual({ ok: false, error: 'validation' });
    expect(d.addDealDetails).not.toHaveBeenCalled();
  });

  test('trade-in without a boat named, and "no"', () => {
    expect(detailsFieldValues({ token: 't', tradeIn: true, tradeInBoat: undefined })['Trade-in']).toBe('Yes');
    expect(detailsFieldValues({ token: 't', tradeIn: false, tradeInBoat: undefined })['Trade-in']).toBe('No');
  });
});

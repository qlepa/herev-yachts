import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Lead } from '../../lead';

/**
 * Step 2 (P17) ties the visitor's optional answers to the lead they just
 * sent without a database: `/api/lead` returns a signed token naming the
 * deal; `/api/lead-details` accepts answers only with a valid, fresh token.
 * HMAC-SHA256 with LEAD_DETAILS_SECRET — without the secret there is no
 * token and the form does not offer step 2.
 */
export interface DetailsTokenPayload {
  /** Pipedrive deal id; null when the CRM failed and the lead went by e-mail only. */
  dealId: number | null;
  name: string;
  /** E-mail or phone — for the e-mail fallback of step 2. */
  contact: string;
  lang: Lead['lang'];
  /** Expiry, epoch milliseconds. */
  exp: number;
}

const TTL_MS = 2 * 60 * 60_000;

const sign = (body: string, secret: string) => createHmac('sha256', secret).update(body).digest('base64url');

export function signDetailsToken(payload: Omit<DetailsTokenPayload, 'exp'>, secret: string, now = Date.now()): string {
  const body = Buffer.from(JSON.stringify({ ...payload, exp: now + TTL_MS })).toString('base64url');
  return `${body}.${sign(body, secret)}`;
}

export function verifyDetailsToken(token: string, secret: string, now = Date.now()): DetailsTokenPayload | undefined {
  const [body, sig] = token.split('.');
  if (!body || !sig) return undefined;
  const expected = Buffer.from(sign(body, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return undefined;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as DetailsTokenPayload;
    if (typeof p.exp !== 'number' || p.exp < now) return undefined;
    if (p.dealId !== null && typeof p.dealId !== 'number') return undefined;
    return p;
  } catch {
    return undefined;
  }
}

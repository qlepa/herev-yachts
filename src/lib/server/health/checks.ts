import { DEAL_FIELD_NAMES } from '../lead/pipedrive';

/**
 * Read-only probes behind `/api/health` (docs/testing-strategy.md §3 L6).
 * A detail names what is wrong — documents, fields, variables — and never
 * carries a secret value or a personal address.
 */
export interface CheckResult {
  ok: boolean;
  detail: string;
}

const notSet = (name: string): CheckResult => ({ ok: false, detail: `${name} is not set` });

/** Every variable in `vars` must be non-empty; only the names are reported. */
export function checkEnv(vars: Record<string, string | undefined>): CheckResult {
  const missing = Object.entries(vars)
    .filter(([, value]) => !value?.trim())
    .map(([name]) => name);
  return missing.length
    ? { ok: false, detail: `missing: ${missing.join(', ')}` }
    : { ok: true, detail: `${Object.keys(vars).length} variables set` };
}

/** The single-instance documents every build needs exist in the published dataset. */
export async function checkSanity(
  ids: string[],
  query: (groq: string, params: Record<string, unknown>) => Promise<unknown>,
): Promise<CheckResult> {
  const found = await query('*[_id in $ids]._id', { ids });
  const present = new Set(Array.isArray(found) ? found : []);
  const missing = ids.filter((id) => !present.has(id));
  return missing.length
    ? { ok: false, detail: `missing documents: ${missing.join(', ')}` }
    : { ok: true, detail: `${ids.length} documents published` };
}

/** An empty list is not fatal (the endpoint falls back), but nobody should rely on that. */
export async function checkRecipients(load: () => Promise<string[]>): Promise<CheckResult> {
  const count = (await load()).length;
  return count
    ? { ok: true, detail: `${count} address(es)` }
    : { ok: false, detail: 'list in Sanity is empty — notifications go to LEAD_FALLBACK_EMAIL only' };
}

const PIPEDRIVE = 'https://api.pipedrive.com/v1';

async function pipedriveGet<T>(path: string, token: string, fetchFn: typeof fetch): Promise<T> {
  const endpoint = path.split('?')[0];
  const res = await fetchFn(`${PIPEDRIVE}${path}${path.includes('?') ? '&' : '?'}api_token=${encodeURIComponent(token)}`);
  // The URL carries the token — report the status only.
  if (!res.ok) throw new Error(`Pipedrive ${endpoint} HTTP ${res.status}`);
  const json = (await res.json()) as { success?: boolean; data?: T };
  if (json.success === false) throw new Error(`Pipedrive ${endpoint} success=false`);
  return json.data as T;
}

export async function checkPipedrive(token: string | undefined, fetchFn: typeof fetch = fetch): Promise<CheckResult> {
  if (!token) return notSet('PIPEDRIVE_API_TOKEN');
  await pipedriveGet('/users/me', token, fetchFn);
  return { ok: true, detail: 'token accepted' };
}

/**
 * Deal fields from docs/kontrakt-api-lead.md exist (by name) and the
 * `Dealer` field offers every dealer's `pipedriveOptionLabel` verbatim.
 * A gap does not lose a lead — the value lands in the deal note.
 */
export async function checkPipedriveFields(
  token: string | undefined,
  dealerLabels: string[],
  fetchFn: typeof fetch = fetch,
): Promise<CheckResult> {
  if (!token) return notSet('PIPEDRIVE_API_TOKEN');
  const fields =
    (await pipedriveGet<Array<{ name: string; options?: Array<{ label: string }> }> | null>(
      '/dealFields?limit=500',
      token,
      fetchFn,
    )) ?? [];
  const names = new Set(fields.map((f) => f.name));
  const problems: string[] = [];
  const missingFields = Object.values(DEAL_FIELD_NAMES).filter((name) => !names.has(name));
  if (missingFields.length) problems.push(`missing deal fields: ${missingFields.join(', ')}`);
  const dealerField = fields.find((f) => f.name === DEAL_FIELD_NAMES.dealer);
  if (dealerField) {
    const options = new Set((dealerField.options ?? []).map((o) => o.label));
    const missingOptions = dealerLabels.filter((label) => !options.has(label));
    if (missingOptions.length) problems.push(`"${DEAL_FIELD_NAMES.dealer}" lacks options: ${missingOptions.join(', ')}`);
  }
  return problems.length
    ? { ok: false, detail: problems.join('; ') }
    : { ok: true, detail: `${Object.keys(DEAL_FIELD_NAMES).length} fields, ${dealerLabels.length} dealer option(s)` };
}

/** `Herev <leads@herev.com>` → `herev.com`. */
export function senderDomain(from: string): string {
  const address = from.match(/<([^>]+)>/)?.[1] ?? from;
  return address.split('@')[1]?.trim().toLowerCase() ?? '';
}

/** Key valid and the sender's domain verified (without it confirmations to enquirers bounce). */
export async function checkResend(
  apiKey: string | undefined,
  from: string | undefined,
  fetchFn: typeof fetch = fetch,
): Promise<CheckResult> {
  if (!apiKey) return notSet('RESEND_API_KEY');
  if (!from) return notSet('LEAD_FROM_EMAIL');
  const res = await fetchFn('https://api.resend.com/domains', { headers: { Authorization: `Bearer ${apiKey}` } });
  if (res.status === 401) {
    const body = (await res.json().catch(() => ({}))) as { name?: string };
    // A sending-only key is authenticated but may not list domains.
    if (body.name === 'restricted_api_key') {
      return { ok: true, detail: 'key accepted (sending access only — domain status not readable)' };
    }
  }
  if (!res.ok) throw new Error(`Resend /domains HTTP ${res.status}`);
  const { data = [] } = (await res.json()) as { data?: Array<{ name: string; status: string }> };
  const domain = senderDomain(from);
  const status = data.find((d) => d.name.toLowerCase() === domain)?.status ?? 'not added';
  return { ok: status === 'verified', detail: `sender domain ${domain}: ${status}` };
}

/** Cloudflare's dummy secrets: 1x… always passes, 2x… always fails, 3x… always "already spent". */
const TURNSTILE_TEST_SECRET = /^[123]x0+AA$/;

/**
 * Siteverify with a dummy token: a valid secret answers
 * `invalid-input-response`, a wrong one `invalid-input-secret`.
 */
export async function checkTurnstile(secret: string | undefined, fetchFn: typeof fetch = fetch): Promise<CheckResult> {
  if (!secret) return notSet('TURNSTILE_SECRET_KEY');
  if (TURNSTILE_TEST_SECRET.test(secret)) return { ok: false, detail: 'Cloudflare test secret — no bot protection' };
  const res = await fetchFn('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: 'health-check' }),
  });
  if (!res.ok) throw new Error(`Turnstile siteverify HTTP ${res.status}`);
  const codes = ((await res.json()) as { 'error-codes'?: string[] })['error-codes'] ?? [];
  const rejected = codes.some((c) => c === 'invalid-input-secret' || c === 'missing-input-secret');
  return rejected ? { ok: false, detail: 'secret rejected' } : { ok: true, detail: 'secret accepted' };
}

/** The public token is URL-restricted, so the probe sends the site's own origin as Referer. */
export async function checkMapbox(
  token: string | undefined,
  origin: string,
  fetchFn: typeof fetch = fetch,
): Promise<CheckResult> {
  if (!token) return notSet('PUBLIC_MAPBOX_TOKEN');
  const res = await fetchFn(`https://api.mapbox.com/tokens/v2?access_token=${encodeURIComponent(token)}`, {
    headers: { Referer: `${origin}/` },
  });
  const { code } = (await res.json().catch(() => ({}))) as { code?: string };
  return { ok: code === 'TokenValid', detail: code ?? `HTTP ${res.status}` };
}

/**
 * Brevo double opt-in sign-up (A9, P24): the contact is added to the list
 * only after clicking the link in the confirmation e-mail Brevo sends.
 * One list and one confirmation template per language — no custom contact
 * attributes, which would have to exist in the Brevo account first.
 * API: POST /v3/contacts/doubleOptinConfirmation (201 on success).
 */
export interface BrevoConfig {
  apiKey: string;
  /** Language → list id, from BREVO_NEWSLETTER_LISTS ("en:3,pl:4,es:5,it:6"). */
  lists: Record<string, number>;
  /** Language → DOI template id, from BREVO_DOI_TEMPLATES (same format). */
  templates: Record<string, number>;
  fetchFn?: typeof fetch;
}

/** "en:3,pl:4" → { en: 3, pl: 4 }; anything malformed is skipped. */
export function parseIdMap(value: string | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  for (const part of (value ?? '').split(',')) {
    const [lang, id] = part.split(':').map((s) => s.trim());
    const n = Number(id);
    if (lang && Number.isInteger(n) && n > 0) out[lang] = n;
  }
  return out;
}

export async function subscribeDoubleOptIn(email: string, lang: string, redirectionUrl: string, config: BrevoConfig): Promise<void> {
  const listId = config.lists[lang];
  const templateId = config.templates[lang];
  if (!listId || !templateId) throw new Error(`Brevo: no list or template configured for "${lang}"`);
  const res = await (config.fetchFn ?? fetch)('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', accept: 'application/json', 'api-key': config.apiKey },
    body: JSON.stringify({ email, includeListIds: [listId], templateId, redirectionUrl }),
  });
  if (res.ok) return;
  const body = (await res.json().catch(() => ({}))) as { code?: string; message?: string };
  throw new Error(`Brevo ${res.status}: ${body.code ?? ''} ${body.message ?? ''}`.trim());
}

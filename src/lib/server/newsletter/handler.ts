import { newsletterSchema } from '../../newsletter';

/**
 * `/api/newsletter` orchestration (A9), free of I/O: Turnstile first, then
 * the shared schema, then Brevo's double opt-in. The visitor only needs to
 * know whether to check their inbox; details go to the log.
 */
export interface NewsletterDeps {
  /** False when Brevo is not configured — the form is not rendered then either. */
  configured: boolean;
  verifyTurnstile: (token: string | undefined) => Promise<boolean>;
  subscribe: (email: string, lang: string) => Promise<void>;
  log: Pick<Console, 'error' | 'warn'>;
}

export type NewsletterResponse =
  | { status: 200; body: { ok: true } }
  | { status: 400; body: { ok: false; error: 'turnstile' | 'validation'; fields?: string[] } }
  | { status: 502; body: { ok: false; error: 'delivery' } }
  | { status: 503; body: { ok: false; error: 'unavailable' } };

export async function handleNewsletter(rawBody: unknown, deps: NewsletterDeps): Promise<NewsletterResponse> {
  if (!deps.configured) return { status: 503, body: { ok: false, error: 'unavailable' } };
  const token =
    rawBody && typeof rawBody === 'object' && typeof (rawBody as { turnstileToken?: unknown }).turnstileToken === 'string'
      ? (rawBody as { turnstileToken: string }).turnstileToken
      : undefined;
  if (!(await deps.verifyTurnstile(token))) return { status: 400, body: { ok: false, error: 'turnstile' } };

  const parsed = newsletterSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? i.message)))];
    return { status: 400, body: { ok: false, error: 'validation', fields } };
  }
  try {
    await deps.subscribe(parsed.data.email, parsed.data.lang);
    return { status: 200, body: { ok: true } };
  } catch (err) {
    deps.log.error(`newsletter: Brevo failed (${parsed.data.lang}, ${parsed.data.source}) — ${err instanceof Error ? err.message : err}`);
    return { status: 502, body: { ok: false, error: 'delivery' } };
  }
}

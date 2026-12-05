import type { APIRoute } from 'astro';
import { handleNewsletter } from '../../lib/server/newsletter/handler';
import { parseIdMap, subscribeDoubleOptIn } from '../../lib/server/newsletter/brevo';
import { verifyTurnstile } from '../../lib/server/lead/turnstile';
import { newsletterConfirmedPath } from '../../lib/newsletter';
import type { Locale } from '../../lib/i18n';

// Newsletter sign-up (A9, docs/kontrakt-api-lead.md). Serverless on Vercel.
export const prerender = false;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, error: 'validation' });
  }
  const env = import.meta.env;
  const apiKey = (env.BREVO_API_KEY as string | undefined) || undefined;
  const lists = parseIdMap(env.BREVO_NEWSLETTER_LISTS as string | undefined);
  const templates = parseIdMap(env.BREVO_DOI_TEMPLATES as string | undefined);
  const turnstileSecret = env.TURNSTILE_SECRET_KEY as string | undefined;
  const origin = new URL(request.url).origin;

  let ip: string | undefined;
  try {
    ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress;
  } catch {
    ip = undefined;
  }

  const result = await handleNewsletter(body, {
    configured: Boolean(apiKey && Object.keys(lists).length && Object.keys(templates).length),
    verifyTurnstile: (token) => {
      if (!turnstileSecret) return Promise.resolve(!env.PROD);
      return verifyTurnstile(token, ip, turnstileSecret);
    },
    subscribe: (email, lang) =>
      subscribeDoubleOptIn(email, lang, new URL(newsletterConfirmedPath(lang as Locale), origin).href, { apiKey: apiKey!, lists, templates }),
    log: console,
  });
  return json(result.status, result.body);
};

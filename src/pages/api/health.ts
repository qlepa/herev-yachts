import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { LOCALES } from '../../lib/i18n';
import { loadQuery } from '../../lib/server/cms/client';
import { loadNotificationRecipients } from '../../lib/server/cms/notificationRecipients';
import {
  checkEnv,
  checkMapbox,
  checkPipedrive,
  checkPipedriveFields,
  checkRecipients,
  checkResend,
  checkSanity,
  checkTurnstile,
} from '../../lib/server/health/checks';
import { isAuthorized, runChecks } from '../../lib/server/health/run';
import { HOME_PAGE_ID, SITE_SETTINGS_ID, uiStringsId } from '../../sanity/documentIds';

// Serverless on Vercel, like /api/lead. Contract: docs/testing-strategy.md §3 L6.
export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const env = import.meta.env;
  // Without the key the endpoint does not exist — no hint that it is there.
  if (!isAuthorized(request.headers.get('x-health-key'), env.HEALTH_KEY as string | undefined)) {
    return new Response('Not found', { status: 404 });
  }

  // Static reads (Vite only replaces explicit `import.meta.env.X`). Every
  // variable from .env.example that production needs; the flags
  // SANITY_PREVIEW and PUBLIC_INDEXING_ENABLED are legitimately unset.
  const vars: Record<string, string | undefined> = {
    PUBLIC_SANITY_PROJECT_ID: env.PUBLIC_SANITY_PROJECT_ID,
    PUBLIC_SANITY_DATASET: env.PUBLIC_SANITY_DATASET,
    SANITY_API_READ_TOKEN: env.SANITY_API_READ_TOKEN,
    PUBLIC_MAPBOX_TOKEN: env.PUBLIC_MAPBOX_TOKEN,
    PUBLIC_TURNSTILE_SITE_KEY: env.PUBLIC_TURNSTILE_SITE_KEY,
    TURNSTILE_SECRET_KEY: env.TURNSTILE_SECRET_KEY,
    PIPEDRIVE_API_TOKEN: env.PIPEDRIVE_API_TOKEN,
    RESEND_API_KEY: env.RESEND_API_KEY,
    LEAD_FROM_EMAIL: env.LEAD_FROM_EMAIL,
    LEAD_FALLBACK_EMAIL: env.LEAD_FALLBACK_EMAIL,
    LEAD_DETAILS_SECRET: env.LEAD_DETAILS_SECRET,
  };
  const dealerLabels = (await getCollection('dealers')).map((d) => d.data.pipedriveOptionLabel);
  const sanityIds = [SITE_SETTINGS_ID, HOME_PAGE_ID, ...LOCALES.map(uiStringsId)];

  const report = await runChecks({
    env: { critical: true, run: async () => checkEnv(vars) },
    sanity: { critical: true, run: () => checkSanity(sanityIds, (q, p) => loadQuery(q, p, false)) },
    recipients: { critical: false, run: () => checkRecipients(loadNotificationRecipients) },
    pipedrive: { critical: true, run: () => checkPipedrive(vars.PIPEDRIVE_API_TOKEN) },
    pipedriveFields: { critical: false, run: () => checkPipedriveFields(vars.PIPEDRIVE_API_TOKEN, dealerLabels) },
    resend: { critical: true, run: () => checkResend(vars.RESEND_API_KEY, vars.LEAD_FROM_EMAIL) },
    turnstile: { critical: true, run: () => checkTurnstile(vars.TURNSTILE_SECRET_KEY) },
    mapbox: {
      critical: false,
      run: () => checkMapbox(vars.PUBLIC_MAPBOX_TOKEN, new URL(request.url).origin),
    },
  });

  return new Response(JSON.stringify(report), {
    status: report.ok ? 200 : 503,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};

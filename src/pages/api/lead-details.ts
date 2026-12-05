import type { APIRoute } from 'astro';
import { handleLeadDetails } from '../../lib/server/lead/details';
import { addDealDetails } from '../../lib/server/lead/pipedrive';
import { sendMail } from '../../lib/server/lead/resend';
import { loadNotificationRecipients } from '../../lib/server/cms/notificationRecipients';

// Step 2 of an enquiry (P17, docs/kontrakt-api-lead.md). Serverless on Vercel.
export const prerender = false;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export const POST: APIRoute = async ({ request }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, error: 'validation' });
  }
  const env = import.meta.env;
  const pipedriveToken = env.PIPEDRIVE_API_TOKEN as string | undefined;
  const resendKey = env.RESEND_API_KEY as string | undefined;
  const from = env.LEAD_FROM_EMAIL as string | undefined;

  const result = await handleLeadDetails(body, {
    secret: (env.LEAD_DETAILS_SECRET as string | undefined) || undefined,
    addDealDetails: (dealId, values) => {
      if (!pipedriveToken) return Promise.reject(new Error('PIPEDRIVE_API_TOKEN is not set'));
      return addDealDetails(dealId, values, { apiToken: pipedriveToken });
    },
    loadRecipients: loadNotificationRecipients,
    sendMail: (message) => {
      if (!resendKey || !from) return Promise.reject(new Error('RESEND_API_KEY / LEAD_FROM_EMAIL is not set'));
      return sendMail(message, { apiKey: resendKey, from });
    },
    fallbackEmail: (env.LEAD_FALLBACK_EMAIL as string | undefined) || undefined,
    log: console,
  });
  return json(result.status, result.body);
};

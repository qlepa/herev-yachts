import { leadDetailsSchema, type LeadDetails } from '../../lead';
import { verifyDetailsToken } from './detailsToken';
import { DEAL_FIELD_NAMES, type DealFieldValues } from './pipedrive';
import { renderDetailsMail } from './templates';

/**
 * `/api/lead-details` orchestration (step 2, P17), free of I/O like
 * `handleLead`. The answers go onto the deal; when there is no deal or the
 * CRM fails they go to the team by e-mail. The lead itself is already safe —
 * step 2 can only add to it.
 */
export interface DetailsDeps {
  /** LEAD_DETAILS_SECRET; unset = step 2 is off (the lead endpoint issues no tokens). */
  secret: string | undefined;
  addDealDetails: (dealId: number, values: DealFieldValues) => Promise<void>;
  loadRecipients: () => Promise<string[]>;
  sendMail: (message: { to: string[]; subject: string; text: string; html: string }) => Promise<void>;
  fallbackEmail: string | undefined;
  log: Pick<Console, 'error' | 'warn'>;
  now?: () => number;
}

export type DetailsResponse =
  | { status: 200; body: { ok: true } }
  | { status: 400; body: { ok: false; error: 'validation' | 'token' } }
  | { status: 502; body: { ok: false; error: 'delivery' } };

// English labels for the CRM and the team's e-mail (the form shows translated ones).
const TIMELINE: Record<NonNullable<LeadDetails['timeline']>, string> = {
  lt3m: 'Within 3 months',
  '3to12m': '3–12 months',
  gt12m: 'More than a year',
  researching: 'Just researching',
};
const BUDGET: Record<NonNullable<LeadDetails['budget']>, string> = {
  lt250k: 'Up to €250k',
  '250to500k': '€250k–500k',
  '500kto1m': '€500k–1m',
  '1to3m': '€1m–3m',
  gt3m: 'Over €3m',
};

export function detailsFieldValues(d: LeadDetails): DealFieldValues {
  const n = DEAL_FIELD_NAMES;
  const tradeIn = d.tradeIn === undefined ? undefined : d.tradeIn ? (d.tradeInBoat ? `Yes — ${d.tradeInBoat}` : 'Yes') : 'No';
  return {
    [n.country]: d.country,
    [n.timeline]: d.timeline && TIMELINE[d.timeline],
    [n.budget]: d.budget && BUDGET[d.budget],
    [n.tradeIn]: tradeIn,
  };
}

export async function handleLeadDetails(rawBody: unknown, deps: DetailsDeps): Promise<DetailsResponse> {
  const parsed = leadDetailsSchema.safeParse(rawBody);
  if (!parsed.success) return { status: 400, body: { ok: false, error: 'validation' } };
  const who = deps.secret ? verifyDetailsToken(parsed.data.token, deps.secret, (deps.now ?? Date.now)()) : undefined;
  if (!who) return { status: 400, body: { ok: false, error: 'token' } };

  const values = detailsFieldValues(parsed.data);
  let dealError: string | undefined;
  if (who.dealId !== null) {
    try {
      await deps.addDealDetails(who.dealId, values);
      return { status: 200, body: { ok: true } };
    } catch (err) {
      dealError = err instanceof Error ? err.message : String(err);
      deps.log.error(`lead-details: Pipedrive failed for deal ${who.dealId} — ${dealError}`);
    }
  }

  let recipients: string[] = [];
  try {
    recipients = await deps.loadRecipients();
  } catch (err) {
    deps.log.error(`lead-details: could not read notificationRecipients — ${err instanceof Error ? err.message : err}`);
  }
  if (recipients.length === 0 && deps.fallbackEmail) recipients = [deps.fallbackEmail];
  try {
    if (recipients.length === 0) throw new Error('no recipients');
    await deps.sendMail({ ...renderDetailsMail(who, Object.entries(values), dealError), to: recipients });
    return { status: 200, body: { ok: true } };
  } catch (err) {
    deps.log.error(`lead-details: LOST — ${err instanceof Error ? err.message : err}. Details: ${JSON.stringify({ who, values })}`);
    return { status: 502, body: { ok: false, error: 'delivery' } };
  }
}

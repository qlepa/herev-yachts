import { z } from 'astro/zod';

/**
 * Lead payload — one schema for the form island and `/api/lead`
 * (docs/kontrakt-api-lead.md). Isomorphic: no server imports here.
 */
/** `guide`: the buyer's guide request on the homepage (name + e-mail; an advisor sends the guide). */
export const LEAD_SOURCES = ['home', 'services', 'brand', 'yacht', 'stock', 'compare', 'guide', 'quiz'] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

/** What the visitor asks for on a model or unit page (P17): an offer, a viewing/sea trial, financing. */
export const LEAD_INTENTS = ['offer', 'viewing', 'financing'] as const;
export type LeadIntent = (typeof LEAD_INTENTS)[number];

/**
 * The buyer's guide PDF per language, served from `public/guide/`. Replace
 * the file to publish a new edition; the confirmation e-mail links to it.
 */
export function guidePdfPath(lang: Lead['lang']): string {
  return `/guide/herev-yacht-buyers-guide-${lang}.pdf`;
}

/** sessionStorage key written by the inline script in `Layout.astro`. */
export const UTM_STORAGE_KEY = 'herev-utm';

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

export const leadSchema = z
  .object({
    lang: z.enum(['en', 'pl', 'es', 'it']),
    source: z.enum(LEAD_SOURCES),
    name: z.string().trim().min(2, 'name').max(120, 'name'),
    email: z.email('email').max(200, 'email').optional(),
    phone: z.string().trim().min(5, 'phone').max(40, 'phone').optional(),
    /** Model the visitor typed or the page's model/unit name. */
    model: optionalText(120),
    message: optionalText(2000),
    /** Brand key of the page (brand, yacht, stock) — routes the deal to the brand's default dealer. */
    brand: optionalText(40),
    /** translationKey of the catalogue model (yacht page). */
    yachtKey: optionalText(120),
    /** translationKey of the unit (available-now page). */
    stockKey: optionalText(120),
    /** Compare variant: translationKeys of the compared yachts. */
    comparedKeys: z.array(z.string().trim().min(1).max(120)).min(2).max(3).optional(),
    financing: z.boolean().default(false),
    stockInterest: z.boolean().default(false),
    intent: z.enum(LEAD_INTENTS).optional(),
    /** Yachts the visitor viewed before enquiring (only with their consent; shown in the form). */
    viewed: z.array(z.string().trim().min(1).max(120)).max(10).optional(),
    /** Boat finder (A7): the visitor's answers, e.g. "use: weekend · people: family · …". */
    quiz: optionalText(300),
    /** GDPR: separate, never pre-checked; the exact wording shown travels with the lead. */
    consent: z.literal(true, 'consent'),
    consentText: z.string().trim().min(1).max(600),
    utm: z
      .object({
        source: optionalText(200),
        medium: optionalText(200),
        campaign: optionalText(200),
      })
      .optional(),
    pageUrl: optionalText(500),
    turnstileToken: z.string().max(4000).optional(),
  })
  .refine((d) => d.email || d.phone, { message: 'contact', path: ['contact'] });

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;

/** Step 2 (P17): optional answers sent after the lead, tied to it by the token `/api/lead` returned. */
export const PURCHASE_TIMELINES = ['lt3m', '3to12m', 'gt12m', 'researching'] as const;
export const BUDGET_RANGES = ['lt250k', '250to500k', '500kto1m', '1to3m', 'gt3m'] as const;

export const leadDetailsSchema = z
  .object({
    token: z.string().min(10).max(2000),
    country: z.string().regex(/^[A-Z]{2}$/).optional(),
    timeline: z.enum(PURCHASE_TIMELINES).optional(),
    budget: z.enum(BUDGET_RANGES).optional(),
    tradeIn: z.boolean().optional(),
    /** Make/model of the boat offered in part exchange. */
    tradeInBoat: optionalText(200),
  })
  .refine((d) => d.country || d.timeline || d.budget || d.tradeIn !== undefined, { message: 'empty', path: ['details'] });

export type LeadDetailsInput = z.input<typeof leadDetailsSchema>;
export type LeadDetails = z.output<typeof leadDetailsSchema>;

/** Field-level error codes the form shows; anything else is a generic error. */
export type LeadFieldError = 'name' | 'contact' | 'email' | 'phone' | 'consent';

/** First issue per field, keyed by the form field. */
export function leadFieldErrors(issues: z.ZodError['issues']): Partial<Record<LeadFieldError, true>> {
  const out: Partial<Record<LeadFieldError, true>> = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? '');
    const code = issue.message;
    if (field === 'name') out.name = true;
    else if (field === 'contact') out.contact = true;
    else if (field === 'email') out.email = true;
    else if (field === 'phone') out.phone = true;
    else if (field === 'consent' || code === 'consent') out.consent = true;
  }
  return out;
}

const FIELD_ERRORS: readonly LeadFieldError[] = ['name', 'contact', 'email', 'phone', 'consent'];

/**
 * Field names from a 400 `{ error: 'validation', fields }` response → the form's field errors
 * (B7: the server can reject what the client let through, e.g. an older bundle).
 */
export function fieldErrorsFromServer(fields: unknown): Partial<Record<LeadFieldError, true>> {
  if (!Array.isArray(fields)) return {};
  const out: Partial<Record<LeadFieldError, true>> = {};
  for (const f of fields) if ((FIELD_ERRORS as readonly unknown[]).includes(f)) out[f as LeadFieldError] = true;
  return out;
}

/** The compact form has one "e-mail or phone" field. */
export function splitContact(value: string): { email?: string; phone?: string } {
  const v = value.trim();
  if (!v) return {};
  return v.includes('@') ? { email: v } : { phone: v };
}

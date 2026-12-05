import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  BUDGET_RANGES,
  fieldErrorsFromServer,
  LEAD_INTENTS,
  leadDetailsSchema,
  leadFieldErrors,
  leadSchema,
  PURCHASE_TIMELINES,
  splitContact,
  UTM_STORAGE_KEY,
  type LeadDetailsInput,
  type LeadFieldError,
  type LeadInput,
  type LeadIntent,
  type LeadSource,
} from '../lib/lead';
import { trackEvent } from '../lib/consent';
import { readViewed, type ViewedItem } from '../lib/viewed';
import { countryFromLanguage, countryOptions } from '../lib/countries';
import type { LeadFormMoreStrings } from '../lib/lead-strings';

/**
 * Enquiry form (Step 5). Replaces the visual-only <form> inside LeadModule
 * and YachtLeadModule; the surrounding section stays static. Validates with
 * the same Zod schema as /api/lead, gets a Turnstile token on first focus
 * (the widget only shows up when Cloudflare needs an interaction) and
 * attaches UTM parameters captured by the inline script in Layout.astro.
 */
export interface LeadFormStrings {
  name: string;
  /** Compact variant: one "e-mail or phone" field. */
  contact: string;
  email: string;
  phone: string;
  model: string;
  message: string;
  cta: string;
  sending: string;
  successHeading: string;
  successBody: string;
  error: string;
  privacy: string;
  /** Published privacy policy, opened in a new tab from the consent label. */
  privacyLink?: { href: string; text: string };
  financing: string;
  stockInterest: string;
  errors: Record<LeadFieldError, string>;
}

export interface LeadFormContext {
  lang: LeadInput['lang'];
  source: LeadSource;
  brand?: string;
  yachtKey?: string;
  stockKey?: string;
  /** Compare variant: translationKeys of the compared yachts. */
  comparedKeys?: string[];
  /** Page's model/unit name — shown read-only in the yacht variant. */
  model?: string;
  /** Boat finder answers for the advisor (A7). */
  quiz?: string;
}

interface Props {
  /** `guide`: name + e-mail only (buyer's guide request; the subject comes from `context.model`). */
  variant: 'compact' | 'yacht' | 'guide';
  context: LeadFormContext;
  strings: LeadFormStrings;
  /** Compact variant: suggestions for the model field. */
  models?: string[];
  showFinancing?: boolean;
  showStockInterest?: boolean;
  /** Model/unit pages: offer / viewing / financing choice, preset by `#lead-{intent}` links (P17). */
  showIntent?: boolean;
  /** Intent, viewed-yachts and step-2 texts; without them those parts are not shown. */
  more?: LeadFormMoreStrings;
  turnstileSiteKey?: string;
  fallbackContact: string;
  /** Rendered on the right of the submit button (brochure link). */
  children?: React.ReactNode;
}

type Status = 'idle' | 'sending' | 'done' | 'error';

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id: string) => void;
    };
  }
}

const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
    const script = existing ?? document.createElement('script');
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => reject(new Error('turnstile script')), { once: true });
    if (!existing) {
      script.src = TURNSTILE_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

function readUtm(): LeadInput['utm'] {
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const pick = (k: string) => (typeof parsed[k] === 'string' ? (parsed[k] as string) : undefined);
    return { source: pick('source'), medium: pick('medium'), campaign: pick('campaign') };
  } catch {
    return undefined;
  }
}

const inputBase =
  'w-full bg-transparent border-b border-[rgba(236,239,238,.32)] text-white placeholder-white/40 py-3 px-0 text-[15px] font-body focus:outline-none focus:border-white/60 transition-colors';
const inputError = 'border-gilt';
const checkboxBase = 'w-[17px] h-[17px] accent-gilt shrink-0';
const btnGilt =
  'inline-flex items-center gap-3 px-[26px] py-[15px] font-body font-semibold text-sm rounded-soft transition-colors cursor-pointer bg-gilt text-ink hover:bg-[#b8923d] disabled:opacity-60 disabled:cursor-wait';
const selectBase = `${inputBase} appearance-none cursor-pointer [&>option]:text-ink`;
const labelText = 'block text-[13px] text-[rgba(236,239,238,.7)] mb-1';

/** `#lead-viewing` → 'viewing' (links in the hero and the financing section). */
function intentFromHash(hash: string): LeadIntent | undefined {
  const m = hash.match(/^#lead-(\w+)$/);
  return m && (LEAD_INTENTS as readonly string[]).includes(m[1]!) ? (m[1] as LeadIntent) : undefined;
}

/**
 * Step 2 (P17): optional answers after the lead went through, sent with the
 * token `/api/lead` returned. Failing here never affects the lead.
 */
function LeadDetailsStep({ token, lang, t }: { token: string; lang: string; t: LeadFormMoreStrings['step2'] }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [tradeIn, setTradeIn] = useState<boolean | undefined>(undefined);
  const countries = useMemo(() => countryOptions(lang), [lang]);
  const [country, setCountry] = useState('');
  useEffect(() => setCountry(countryFromLanguage(navigator.language) ?? ''), []);

  if (state === 'done') return <p className="text-[var(--color-paper-72)] text-body mt-6" role="status">{t.thanks}</p>;

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const pick = (k: string) => (String(data.get(k) ?? '') || undefined) as never;
    const input: LeadDetailsInput = {
      token,
      country: pick('country'),
      timeline: pick('timeline'),
      budget: pick('budget'),
      tradeIn,
      tradeInBoat: tradeIn ? pick('tradeInBoat') : undefined,
    };
    // Nothing chosen = nothing to send; the visitor skipped step 2.
    if (!leadDetailsSchema.safeParse(input).success) return setState('done');
    setState('sending');
    try {
      const res = await fetch('/api/lead-details', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
      setState(res.ok ? 'done' : 'error');
    } catch {
      setState('error');
    }
  };

  return (
    <form aria-label={t.heading} onSubmit={onSubmit} className="mt-8 pt-8 border-t border-[rgba(236,239,238,.18)]">
      <p className="font-display text-white text-[1.25rem] leading-tight mb-1" style={{ fontWeight: 400 }}>{t.heading}</p>
      <p className="text-[var(--color-paper-72)] text-sm mb-5">{t.body}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5 mb-5">
        <label>
          <span className={labelText}>{t.country}</span>
          <select name="country" value={country} onChange={(e) => setCountry(e.target.value)} className={selectBase}>
            <option value="">{t.countryNone}</option>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </label>
        <label>
          <span className={labelText}>{t.timeline}</span>
          <select name="timeline" defaultValue="" className={selectBase}>
            <option value="">{t.choose}</option>
            {PURCHASE_TIMELINES.map((k) => <option key={k} value={k}>{t.timelines[k]}</option>)}
          </select>
        </label>
        <label>
          <span className={labelText}>{t.budget}</span>
          <select name="budget" defaultValue="" className={selectBase}>
            <option value="">{t.choose}</option>
            {BUDGET_RANGES.map((k) => <option key={k} value={k}>{t.budgets[k]}</option>)}
          </select>
        </label>
        <fieldset className="border-0 p-0 m-0">
          <legend className={labelText}>{t.tradeIn}</legend>
          <div className="flex gap-6 py-3">
            {([true, false] as const).map((v) => (
              <label key={String(v)} className="flex items-center gap-2 cursor-pointer text-[14px] text-white">
                <input type="radio" name="tradeIn" checked={tradeIn === v} onChange={() => setTradeIn(v)} className={checkboxBase} />
                {v ? t.yes : t.no}
              </label>
            ))}
          </div>
        </fieldset>
        {tradeIn && (
          <input type="text" name="tradeInBoat" placeholder={t.tradeInBoat} maxLength={200} className={`${inputBase} md:col-span-2`} />
        )}
      </div>
      <button type="submit" disabled={state === 'sending'} className={btnGilt}>{state === 'sending' ? t.sending : t.submit}</button>
      {state === 'error' && <p className="text-gilt text-[13px] mt-4" role="alert">{t.error}</p>}
    </form>
  );
}

export default function LeadForm({
  variant,
  context,
  strings,
  models,
  showFinancing,
  showStockInterest,
  showIntent,
  more,
  turnstileSiteKey,
  fallbackContact,
  children,
}: Props) {
  const [status, setStatus] = useState<Status>('idle');
  const [intent, setIntent] = useState<LeadIntent>('offer');
  const [viewed, setViewed] = useState<ViewedItem[]>([]);
  const [detailsToken, setDetailsToken] = useState<string | undefined>(undefined);

  // Intent preset by the link that brought the visitor here (#lead-viewing …).
  useEffect(() => {
    if (!showIntent) return;
    const apply = () => {
      const fromHash = intentFromHash(window.location.hash);
      if (fromHash) setIntent(fromHash);
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, [showIntent]);

  // Viewed yachts — only with the visitor's consent (readViewed checks it); the page's own yacht is left out.
  useEffect(() => {
    if (!more || variant === 'guide') return;
    const own = new Set([context.yachtKey, context.stockKey, ...(context.comparedKeys ?? [])]);
    setViewed(readViewed().filter((i) => !own.has(i.key)));
  }, [more, variant, context.yachtKey, context.stockKey, context.comparedKeys]);
  const [errors, setErrors] = useState<Partial<Record<LeadFieldError, true>>>({});
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const tokenRef = useRef<string | undefined>(undefined);
  const tokenWaiters = useRef<Array<(t: string | undefined) => void>>([]);
  const started = useRef(false);

  const setToken = (t: string | undefined) => {
    tokenRef.current = t;
    if (t) {
      tokenWaiters.current.forEach((w) => w(t));
      tokenWaiters.current = [];
    }
  };

  // Turnstile only once the visitor starts filling in the form.
  const startTurnstile = () => {
    if (started.current || !turnstileSiteKey) return;
    started.current = true;
    loadTurnstile()
      .then(() => {
        if (!widgetRef.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(widgetRef.current, {
          sitekey: turnstileSiteKey,
          appearance: 'interaction-only',
          language: context.lang,
          callback: (t: string) => setToken(t),
          'expired-callback': () => setToken(undefined),
          'error-callback': () => setToken(undefined),
        });
      })
      .catch(() => {
        started.current = false;
      });
  };

  useEffect(() => () => tokenWaiters.current.forEach((w) => w(undefined)), []);

  const waitForToken = (): Promise<string | undefined> => {
    if (!turnstileSiteKey) return Promise.resolve(undefined);
    if (tokenRef.current) return Promise.resolve(tokenRef.current);
    startTurnstile();
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(undefined), 15_000);
      tokenWaiters.current.push((t) => {
        clearTimeout(timer);
        resolve(t);
      });
    });
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const text = (k: string) => String(data.get(k) ?? '').trim();

    const contact = variant === 'compact' ? splitContact(text('contact')) : { email: text('email') || undefined, phone: text('phone') || undefined };
    const input: LeadInput = {
      lang: context.lang,
      source: context.source,
      name: text('name'),
      ...contact,
      model: variant === 'compact' ? text('model') || undefined : context.model,
      message: text('message') || undefined,
      brand: context.brand,
      yachtKey: context.yachtKey,
      stockKey: context.stockKey,
      comparedKeys: context.comparedKeys,
      financing: showIntent ? intent === 'financing' : data.get('financing') === 'on',
      stockInterest: data.get('stockInterest') === 'on',
      intent: showIntent ? intent : undefined,
      viewed: viewed.length ? viewed.map((i) => i.name) : undefined,
      quiz: context.quiz,
      consent: (data.get('privacy') === 'on') as true,
      consentText: strings.privacy,
      utm: readUtm(),
      pageUrl: window.location.href,
    };

    const parsed = leadSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(leadFieldErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    setStatus('sending');

    try {
      const turnstileToken = await waitForToken();
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, turnstileToken }),
      });
      if (res.status === 400) {
        // B7: the server's field list points at the field to fix instead of a generic error.
        const body = (await res.json().catch(() => ({}))) as { error?: string; fields?: unknown };
        const fieldErrors = body.error === 'validation' ? fieldErrorsFromServer(body.fields) : {};
        if (Object.keys(fieldErrors).length) {
          setErrors(fieldErrors);
          setStatus('idle');
          setToken(undefined);
          if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
          return;
        }
      }
      if (!res.ok) throw new Error(String(res.status));
      const ok = (await res.json().catch(() => ({}))) as { detailsToken?: unknown };
      if (typeof ok.detailsToken === 'string') setDetailsToken(ok.detailsToken);
      setStatus('done');
      trackEvent('generate_lead', { lead_source: context.source, brand: context.brand });
    } catch {
      setStatus('error');
      if (widgetId.current && window.turnstile) {
        setToken(undefined);
        window.turnstile.reset(widgetId.current);
      }
    }
  };

  if (status === 'done') {
    return (
      <div role="status" className="max-w-[640px]">
        <p className="font-display text-white text-[1.5rem] leading-tight mb-3" style={{ fontWeight: 400 }}>
          {strings.successHeading}
        </p>
        <p className="text-[var(--color-paper-72)] text-body leading-relaxed">{strings.successBody}</p>
        {more && detailsToken && variant !== 'guide' && <LeadDetailsStep token={detailsToken} lang={context.lang} t={more.step2} />}
      </div>
    );
  }

  const fieldError = (key: LeadFieldError) =>
    errors[key] ? (
      <p className="text-gilt text-[12px] mt-1.5" role="alert">
        {strings.errors[key]}
      </p>
    ) : null;

  const compact = variant === 'compact';
  const guide = variant === 'guide';

  return (
    <form
      aria-label="Enquiry form"
      noValidate
      onSubmit={onSubmit}
      onFocusCapture={startTurnstile}
      className={compact ? undefined : 'max-w-[640px]'}
    >
      {showIntent && more && (
        <fieldset className="border-0 p-0 m-0 mb-6">
          <legend className="font-mono text-[11px] tracking-mono uppercase text-gilt mb-3">{more.intent.legend}</legend>
          <div className="flex flex-wrap gap-2">
            {LEAD_INTENTS.map((k) => (
              <label
                key={k}
                className={`cursor-pointer rounded-soft border px-4 py-2.5 text-[14px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gilt ${
                  intent === k ? 'border-gilt bg-gilt/15 text-white' : 'border-[rgba(236,239,238,.32)] text-[rgba(236,239,238,.85)] hover:border-white/60'
                }`}
              >
                <input type="radio" name="intent" value={k} checked={intent === k} onChange={() => setIntent(k)} className="sr-only" />
                {more.intent[k]}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${guide ? 'mb-8' : 'mb-4'}`}>
        <div>
          <input
            type="text"
            name="name"
            placeholder={strings.name}
            autoComplete="name"
            required
            aria-invalid={errors.name || undefined}
            className={`${inputBase} ${errors.name ? inputError : ''}`}
          />
          {fieldError('name')}
        </div>
        {compact ? (
          <div>
            <input
              type="text"
              name="contact"
              placeholder={strings.contact}
              autoComplete="email"
              required
              aria-invalid={errors.contact || errors.email || errors.phone || undefined}
              className={`${inputBase} ${errors.contact || errors.email || errors.phone ? inputError : ''}`}
            />
            {fieldError(errors.email ? 'email' : errors.phone ? 'phone' : 'contact')}
          </div>
        ) : (
          <div>
            <input
              type="email"
              name="email"
              placeholder={strings.email}
              autoComplete="email"
              required
              aria-invalid={errors.email || errors.contact || undefined}
              className={`${inputBase} ${errors.email || errors.contact ? inputError : ''}`}
            />
            {fieldError(errors.email ? 'email' : 'contact')}
          </div>
        )}
      </div>

      {!guide && (
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${compact ? 'mb-8' : 'mb-4'}`}>
        {compact ? (
          <>
            <input
              type="text"
              name="model"
              placeholder={strings.model}
              autoComplete="off"
              list={models?.length ? 'model-list' : undefined}
              className={inputBase}
            />
            {models?.length ? (
              <datalist id="model-list">
                {models.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            ) : null}
            <input type="text" name="message" placeholder={strings.message} className={inputBase} />
          </>
        ) : (
          <>
            <div>
              <input
                type="tel"
                name="phone"
                placeholder={strings.phone}
                autoComplete="tel"
                aria-invalid={errors.phone || undefined}
                className={`${inputBase} ${errors.phone ? inputError : ''}`}
              />
              {fieldError('phone')}
            </div>
            <input
              type="text"
              name="model"
              aria-label={strings.model}
              value={context.model ?? ''}
              readOnly
              className="w-full bg-transparent border-b border-[rgba(236,239,238,.18)] text-[rgba(236,239,238,.6)] py-3 px-0 text-[14px] font-mono focus:outline-none"
            />
          </>
        )}
      </div>

      )}

      {!compact && !guide && (
        <div className="mb-6">
          <textarea name="message" placeholder={strings.message} rows={2} className={`${inputBase} resize-none w-full`} />
        </div>
      )}

      {more && viewed.length > 0 && (
        <div className="mb-6">
          <p className="font-mono text-[11px] tracking-mono uppercase text-gilt mb-1">{more.viewed.label}</p>
          <p className="text-[12px] text-[rgba(236,239,238,.6)] mb-3">{more.viewed.hint}</p>
          <ul className="flex flex-wrap gap-2 m-0 p-0 list-none">
            {viewed.map((item) => (
              <li key={item.key} className="inline-flex items-center gap-2 border border-[rgba(236,239,238,.32)] rounded-soft pl-3 pr-1 py-1 text-[13px] text-white">
                {item.name}
                <button
                  type="button"
                  onClick={() => setViewed((list) => list.filter((i) => i.key !== item.key))}
                  aria-label={more.viewed.remove.replace('{name}', item.name)}
                  className="w-7 h-7 inline-flex items-center justify-center text-[rgba(236,239,238,.7)] hover:text-gilt cursor-pointer bg-transparent border-0"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {showFinancing && !showIntent && (
        <label className="flex items-center gap-3 mb-3.5 cursor-pointer">
          <input type="checkbox" name="financing" className={checkboxBase} />
          <span className="text-[14px] text-[rgba(236,239,238,.85)]">{strings.financing}</span>
        </label>
      )}
      {showStockInterest && (
        <label className="flex items-center gap-3 mb-3.5 cursor-pointer">
          <input type="checkbox" name="stockInterest" className={checkboxBase} />
          <span className="text-[14px] text-[rgba(236,239,238,.85)]">{strings.stockInterest}</span>
        </label>
      )}
      <label className="flex items-start gap-3 mb-7 cursor-pointer">
        <input
          type="checkbox"
          name="privacy"
          required
          aria-invalid={errors.consent || undefined}
          className={`${checkboxBase} mt-0.5`}
        />
        <span className={`text-[13px] leading-[1.5] ${errors.consent ? 'text-gilt' : 'text-[rgba(236,239,238,.7)]'}`}>
          {strings.privacy}
          {strings.privacyLink && (
            <>
              {' '}
              <a
                href={strings.privacyLink.href}
                target="_blank"
                rel="noopener"
                className="underline underline-offset-2 hover:text-gilt transition-colors"
              >
                {strings.privacyLink.text}
              </a>
            </>
          )}
        </span>
      </label>
      {fieldError('consent')}

      <div ref={widgetRef} className="mb-4 empty:hidden" />

      {/* Phones: submit and the brochure link stack at full width instead of ragged widths. */}
      <div className={compact ? '' : 'grid grid-cols-1 gap-3 sm:flex sm:flex-wrap [&_a]:justify-center'}>
        <button type="submit" disabled={status === 'sending'} className={`${btnGilt} justify-center ${compact ? 'w-full' : ''}`}>
          {status === 'sending' ? strings.sending : strings.cta}
        </button>
        {children}
      </div>

      {status === 'error' && (
        <p className="text-gilt text-[13px] mt-4" role="alert">
          {strings.error}{' '}
          <a href={`mailto:${fallbackContact}`} className="underline">
            {fallbackContact}
          </a>
        </p>
      )}
    </form>
  );
}

import { useState, type FormEvent } from 'react';
import { newsletterSchema, type NewsletterInput, type NewsletterStrings } from '../lib/newsletter';
import type { Locale } from '../lib/i18n';
import { trackEvent } from '../lib/consent';
import { useTurnstile } from './useTurnstile';

/**
 * Newsletter sign-up (A9): e-mail + consent → /api/newsletter → Brevo sends
 * the confirmation link (double opt-in). An island because it posts and
 * needs Turnstile; client:visible, so it hydrates only when scrolled to.
 */
interface Props {
  lang: Locale;
  source: NewsletterInput['source'];
  strings: NewsletterStrings;
  /** Published privacy policy, linked from the consent. */
  privacyLink?: { href: string; text: string };
  turnstileSiteKey?: string;
}

type Status = 'idle' | 'sending' | 'done' | 'error';

export default function NewsletterForm({ lang, source, strings: s, privacyLink, turnstileSiteKey }: Props) {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<{ email?: true; consent?: true }>({});
  const turnstile = useTurnstile(turnstileSiteKey, lang);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    const data = new FormData(e.currentTarget);
    const input: NewsletterInput = {
      email: String(data.get('email') ?? '').trim(),
      lang,
      source,
      consent: (data.get('consent') === 'on') as true,
      consentText: s.consent,
    };
    const parsed = newsletterSchema.safeParse(input);
    if (!parsed.success) {
      const fields = new Set(parsed.error.issues.map((i) => String(i.path[0])));
      setErrors({ ...(fields.has('email') && { email: true }), ...(fields.has('consent') && { consent: true }) });
      return;
    }
    setErrors({});
    setStatus('sending');
    try {
      const turnstileToken = await turnstile.waitForToken();
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, turnstileToken }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('done');
      trackEvent('newsletter_signup', { source });
    } catch {
      setStatus('error');
      turnstile.reset();
    }
  };

  if (status === 'done') {
    return (
      <p role="status" className="text-[15px] leading-relaxed text-white m-0">
        {s.success}
      </p>
    );
  }

  return (
    <form aria-label={s.heading} noValidate onSubmit={onSubmit} onFocusCapture={turnstile.start} className="max-w-[520px]">
      <div className="flex flex-col sm:flex-row gap-3 mb-3">
        <label className="flex-1">
          <span className="sr-only">{s.email}</span>
          <input
            type="email"
            name="email"
            placeholder={s.email}
            autoComplete="email"
            required
            aria-invalid={errors.email || undefined}
            className={`w-full bg-transparent border-b ${errors.email ? 'border-gilt' : 'border-[rgba(236,239,238,.32)]'} text-white placeholder-white/50 py-3 px-0 text-[15px] font-body focus:outline-none focus:border-white/60 transition-colors`}
          />
        </label>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="px-6 py-3 rounded-soft bg-gilt text-ink font-body font-semibold text-sm hover:bg-[#b8923d] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
        >
          {status === 'sending' ? s.sending : s.cta}
        </button>
      </div>
      {errors.email && <p className="text-gilt text-[12px] mb-2" role="alert">{s.errorEmail}</p>}
      <label className="flex items-start gap-3 cursor-pointer">
        <input type="checkbox" name="consent" required aria-invalid={errors.consent || undefined} className="w-[17px] h-[17px] accent-gilt shrink-0 mt-0.5" />
        <span className={`text-[12px] leading-[1.5] ${errors.consent ? 'text-gilt' : 'text-[var(--color-paper-72)]'}`}>
          {s.consent}
          {privacyLink && (
            <>
              {' '}
              <a href={privacyLink.href} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-gilt">
                {privacyLink.text}
              </a>
            </>
          )}
        </span>
      </label>
      {errors.consent && <p className="text-gilt text-[12px] mt-2" role="alert">{s.errorConsent}</p>}
      <div ref={turnstile.widgetRef} className="mt-3 empty:hidden" />
      {status === 'error' && <p className="text-gilt text-[13px] mt-3" role="alert">{s.error}</p>}
    </form>
  );
}

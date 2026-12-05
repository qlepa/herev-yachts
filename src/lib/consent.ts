import type { Locale } from './i18n';

/**
 * Cookie consent + GA4 (Consent Mode v2, "basic" implementation).
 *
 * Nothing from Google is requested before the visitor accepts: the inline
 * snippet in Layout only sets the denied defaults on `dataLayer`; gtag.js is
 * injected by `loadAnalytics` after an "accept". The choice lives in
 * localStorage (no cookie of our own). Two optional categories: analytics
 * (GA4) and "viewed" — remembering the yachts the visitor looked at so the
 * enquiry form can pass them to the advisor (P17, src/lib/viewed.ts). The
 * site has no ads or marketing pixels to consent to.
 *
 * Texts stay in code until the consent banner moves to the CMS
 * (docs/cms-plan.md, 9.3b).
 */

export const CONSENT_STORAGE_KEY = 'herev-consent';
/** Bump when the categories change — older choices are asked again. */
const CONSENT_VERSION = 2;

export interface ConsentChoice {
  v: number;
  analytics: boolean;
  /** Remember viewed yachts and attach them to an enquiry. */
  viewed: boolean;
  /** ISO timestamp of the decision (proof of consent, GDPR art. 7(1)). */
  at: string;
}

export function parseConsent(raw: string | null): ConsentChoice | null {
  if (!raw) return null;
  try {
    const c = JSON.parse(raw) as Partial<ConsentChoice>;
    if (c.v !== CONSENT_VERSION || typeof c.analytics !== 'boolean' || typeof c.viewed !== 'boolean' || typeof c.at !== 'string') return null;
    return { v: c.v, analytics: c.analytics, viewed: c.viewed, at: c.at };
  } catch {
    return null;
  }
}

export function readConsent(): ConsentChoice | null {
  try {
    return parseConsent(localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean, viewed: boolean, now = new Date()): ConsentChoice {
  const choice: ConsentChoice = { v: CONSENT_VERSION, analytics, viewed, at: now.toISOString() };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(choice));
  } catch {
    // Private mode / blocked storage: the choice holds for this page view only.
  }
  return choice;
}

export function hasAnalyticsConsent(): boolean {
  return readConsent()?.analytics === true;
}

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Gtag;
    dataLayer?: unknown[];
  }
}

let loaded = false;

/** Grants analytics storage and injects gtag.js once. Call only after consent. */
export function loadAnalytics(measurementId: string): void {
  const gtag = window.gtag;
  if (!gtag || loaded) return;
  loaded = true;
  gtag('consent', 'update', { analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', measurementId);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(s);
}

/** Withdrawal: deny storage and remove the GA cookies already set on this domain. */
export function revokeAnalytics(): void {
  window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  const host = location.hostname;
  const domains = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`];
  for (const name of document.cookie.split(';').map((c) => c.split('=')[0].trim())) {
    if (name !== '_ga' && !name.startsWith('_ga_')) continue;
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`;
    }
  }
}

/** GA4 event, sent only with consent — never queued for a later "accept". */
export function trackEvent(name: string, params: Record<string, string | number | undefined> = {}): void {
  if (!hasAnalyticsConsent()) return;
  window.gtag?.('event', name, params);
}

export interface ConsentStrings {
  label: string;
  heading: string;
  body: string;
  analytics: { title: string; body: string };
  viewed: { title: string; body: string };
  acceptAll: string;
  rejectAll: string;
  save: string;
  /** Footer link that reopens the banner. */
  settings: string;
}

export const consentStrings: Record<Locale, ConsentStrings> = {
  en: {
    label: 'Cookies',
    heading: 'Your privacy',
    body: 'We store the following in your browser only if you agree. You can change your mind at any time under “Cookie settings” at the bottom of the page.',
    analytics: { title: 'Analytics', body: 'Google Analytics cookies that show us how the site is used, so we can improve it.' },
    viewed: { title: 'Remember the yachts I view', body: 'A list of the yachts you look at, kept in your browser. When you send an enquiry it appears in the form — you can remove any of them — and goes to your advisor.' },
    acceptAll: 'Accept all',
    rejectAll: 'Reject all',
    save: 'Save my choice',
    settings: 'Cookie settings',
  },
  pl: {
    label: 'Cookies',
    heading: 'Twoja prywatność',
    body: 'Poniższe dane zapisujemy w Twojej przeglądarce tylko za Twoją zgodą. Decyzję możesz zmienić w każdej chwili w „Ustawieniach cookies” na dole strony.',
    analytics: { title: 'Analityka', body: 'Pliki cookie Google Analytics, dzięki którym wiemy, jak korzystasz ze strony, i możemy ją ulepszać.' },
    viewed: { title: 'Zapamiętaj oglądane jachty', body: 'Lista jachtów, które oglądasz, przechowywana w Twojej przeglądarce. Gdy wyślesz zapytanie, pojawi się w formularzu — możesz usunąć dowolną pozycję — i trafi do Twojego doradcy.' },
    acceptAll: 'Akceptuję wszystkie',
    rejectAll: 'Odrzucam wszystkie',
    save: 'Zapisz mój wybór',
    settings: 'Ustawienia cookies',
  },
  es: {
    label: 'Cookies',
    heading: 'Su privacidad',
    body: 'Solo guardamos lo siguiente en su navegador si usted lo acepta. Puede cambiar su decisión en cualquier momento en «Configuración de cookies», al pie de la página.',
    analytics: { title: 'Analítica', body: 'Cookies de Google Analytics que nos muestran cómo se usa el sitio para poder mejorarlo.' },
    viewed: { title: 'Recordar los yates que veo', body: 'Una lista de los yates que consulta, guardada en su navegador. Cuando envíe una consulta aparecerá en el formulario —puede eliminar cualquiera— y llegará a su asesor.' },
    acceptAll: 'Aceptar todo',
    rejectAll: 'Rechazar todo',
    save: 'Guardar mi elección',
    settings: 'Configuración de cookies',
  },
  it: {
    label: 'Cookie',
    heading: 'La tua privacy',
    body: 'Salviamo quanto segue nel tuo browser solo con il tuo consenso. Puoi cambiare idea in qualsiasi momento da «Impostazioni cookie» in fondo alla pagina.',
    analytics: { title: 'Analisi', body: 'Cookie di Google Analytics che ci mostrano come viene usato il sito, per migliorarlo.' },
    viewed: { title: 'Ricorda gli yacht che guardo', body: 'Un elenco degli yacht che consulti, conservato nel tuo browser. Quando invii una richiesta compare nel modulo — puoi rimuoverne qualsiasi — e arriva al tuo consulente.' },
    acceptAll: 'Accetto tutto',
    rejectAll: 'Rifiuto tutto',
    save: 'Salva la mia scelta',
    settings: 'Impostazioni cookie',
  },
};

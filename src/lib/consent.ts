import type { Locale } from './i18n';

/**
 * Cookie consent + GA4 (Consent Mode v2, "basic" implementation).
 *
 * Nothing from Google is requested before the visitor accepts: the inline
 * snippet in Layout only sets the denied defaults on `dataLayer`; gtag.js is
 * injected by `loadAnalytics` after an "accept". The choice lives in
 * localStorage (no cookie of our own). Analytics is the only optional
 * category — the site has no ads or marketing pixels to consent to.
 *
 * Texts stay in code until the consent banner moves to the CMS
 * (docs/cms-plan.md, 9.3b).
 */

export const CONSENT_STORAGE_KEY = 'herev-consent';
/** Bump when the categories change — older choices are asked again. */
const CONSENT_VERSION = 1;

export interface ConsentChoice {
  v: number;
  analytics: boolean;
  /** ISO timestamp of the decision (proof of consent, GDPR art. 7(1)). */
  at: string;
}

export function parseConsent(raw: string | null): ConsentChoice | null {
  if (!raw) return null;
  try {
    const c = JSON.parse(raw) as Partial<ConsentChoice>;
    if (c.v !== CONSENT_VERSION || typeof c.analytics !== 'boolean' || typeof c.at !== 'string') return null;
    return { v: c.v, analytics: c.analytics, at: c.at };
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

export function saveConsent(analytics: boolean, now = new Date()): ConsentChoice {
  const choice: ConsentChoice = { v: CONSENT_VERSION, analytics, at: now.toISOString() };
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
  accept: string;
  reject: string;
  /** Footer link that reopens the banner. */
  settings: string;
}

export const consentStrings: Record<Locale, ConsentStrings> = {
  en: {
    label: 'Cookies',
    heading: 'Your privacy',
    body: 'We use analytics cookies (Google Analytics) to understand how the site is used and to improve it. They are set only if you accept. You can change your mind at any time under “Cookie settings” at the bottom of the page.',
    accept: 'Accept analytics',
    reject: 'Reject',
    settings: 'Cookie settings',
  },
  pl: {
    label: 'Cookies',
    heading: 'Twoja prywatność',
    body: 'Używamy analitycznych plików cookie (Google Analytics), żeby wiedzieć, jak korzystasz ze strony, i ją ulepszać. Zapisujemy je tylko po Twojej zgodzie. Decyzję możesz zmienić w każdej chwili w „Ustawieniach cookies” na dole strony.',
    accept: 'Akceptuję analitykę',
    reject: 'Odrzucam',
    settings: 'Ustawienia cookies',
  },
  es: {
    label: 'Cookies',
    heading: 'Su privacidad',
    body: 'Utilizamos cookies analíticas (Google Analytics) para entender cómo se usa el sitio y mejorarlo. Solo se instalan si usted las acepta. Puede cambiar su decisión en cualquier momento en «Configuración de cookies», al pie de la página.',
    accept: 'Aceptar analítica',
    reject: 'Rechazar',
    settings: 'Configuración de cookies',
  },
  it: {
    label: 'Cookie',
    heading: 'La tua privacy',
    body: 'Utilizziamo cookie analitici (Google Analytics) per capire come viene usato il sito e migliorarlo. Vengono installati solo con il tuo consenso. Puoi cambiare idea in qualsiasi momento da «Impostazioni cookie» in fondo alla pagina.',
    accept: 'Accetto l’analisi',
    reject: 'Rifiuto',
    settings: 'Impostazioni cookie',
  },
};

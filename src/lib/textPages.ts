import type { Locale } from './i18n';

/** Text pages from the CMS (privacy, cookies…) — shapes and links, safe for components. */
export type TextPagePurpose = 'privacy' | 'cookies' | 'terms' | 'other';

/** A text page as the footer, the enquiry form and the cookie banner link to it. */
export interface TextPageLink {
  locale: Locale;
  slug: string;
  title: string;
  purpose: TextPagePurpose;
}

export function textPageHref(page: Pick<TextPageLink, 'locale' | 'slug'>): string {
  return `/${page.locale}/legal/${page.slug}/`;
}

/** The page of a given purpose in a language, if one is published. */
export function findTextPage(pages: TextPageLink[], locale: Locale, purpose: TextPagePurpose): TextPageLink | undefined {
  return pages.find((p) => p.locale === locale && p.purpose === purpose);
}

/** Label above the date on a text page. Code-only until the page chrome moves to the CMS. */
export const lastUpdatedLabel: Record<Locale, string> = {
  en: 'Last updated',
  pl: 'Ostatnia aktualizacja',
  es: 'Última actualización',
  it: 'Ultimo aggiornamento',
};

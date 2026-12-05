import type { Locale } from './i18n';

/**
 * Dealer-card texts added with the real dealer data (2026-12-05). Code-only,
 * like the compare texts — not in the Sanity uiStrings spec.
 * `{site}` = host of the manufacturer's dealer page, e.g. "galeon.yachts".
 */
export interface DealerCardStrings {
  serves: string;
  website: string;
  listedOn: string;
}

export const dealerCardStrings: Record<Locale, DealerCardStrings> = {
  en: { serves: 'Also serves', website: 'Dealer website', listedOn: 'Listed on {site}' },
  pl: { serves: 'Obsługuje też', website: 'Strona dealera', listedOn: 'Na liście dealerów {site}' },
  es: { serves: 'También atiende', website: 'Web del concesionario', listedOn: 'En la lista oficial de {site}' },
  it: { serves: 'Serve anche', website: 'Sito del concessionario', listedOn: "Nell'elenco ufficiale di {site}" },
};

/** "https://www.galeon.yachts/dealers/x" → "galeon.yachts". */
export function siteName(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}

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
  /** Next to the model page's enquiry form (A1): `{brand}`, `{n}` = countries with its official dealers. */
  officialDealers: string;
  /** Network country page meta description: `{brands}`, `{country}`, `{n}` locations ("Locations: n" — no plural agreement needed). */
  countryDescription: string;
}

export const dealerCardStrings: Record<Locale, DealerCardStrings> = {
  en: {
    serves: 'Also serves',
    website: 'Dealer website',
    listedOn: 'Listed on {site}',
    officialDealers: '{brand} · OFFICIAL DEALERS IN {n} COUNTRIES',
    countryDescription: 'Official {brands} dealers in {country}. Locations: {n}. Free, independent advice from Herev.',
  },
  pl: {
    serves: 'Obsługuje też',
    website: 'Strona dealera',
    listedOn: 'Na liście dealerów {site}',
    officialDealers: '{brand} · OFICJALNI DEALERZY W {n} KRAJACH',
    countryDescription: 'Oficjalni dealerzy marek {brands} — {country}. Lokalizacje: {n}. Bezpłatna, niezależna porada Herev.',
  },
  es: {
    serves: 'También atiende',
    website: 'Web del concesionario',
    listedOn: 'En la lista oficial de {site}',
    officialDealers: '{brand} · CONCESIONARIOS OFICIALES EN {n} PAÍSES',
    countryDescription: 'Concesionarios oficiales de {brands} en {country}. Ubicaciones: {n}. Asesoramiento independiente y gratuito de Herev.',
  },
  it: {
    serves: 'Serve anche',
    website: 'Sito del concessionario',
    listedOn: "Nell'elenco ufficiale di {site}",
    officialDealers: '{brand} · CONCESSIONARI UFFICIALI IN {n} PAESI',
    countryDescription: 'Concessionari ufficiali {brands} in {country}. Sedi: {n}. Consulenza indipendente e gratuita di Herev.',
  },
};

/** "https://www.galeon.yachts/dealers/x" → "galeon.yachts". */
export function siteName(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}

type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
type StatKey = 'brands' | 'dealerLocations' | 'countries' | 'models';

/** Labels of the homepage figures (A1) — values come from the data, so labels need plural forms. */
const STAT_LABELS: Record<Locale, Record<StatKey, PluralForms>> = {
  en: {
    brands: { one: 'BRAND', other: 'BRANDS' },
    dealerLocations: { one: 'DEALER LOCATION', other: 'DEALER LOCATIONS' },
    countries: { one: 'COUNTRY', other: 'COUNTRIES' },
    models: { one: 'MODEL', other: 'MODELS' },
  },
  pl: {
    brands: { one: 'MARKA', few: 'MARKI', many: 'MAREK', other: 'MARKI' },
    dealerLocations: { one: 'LOKALIZACJA DEALERA', few: 'LOKALIZACJE DEALERÓW', many: 'LOKALIZACJI DEALERÓW', other: 'LOKALIZACJI DEALERÓW' },
    countries: { one: 'KRAJ', few: 'KRAJE', many: 'KRAJÓW', other: 'KRAJU' },
    models: { one: 'MODEL', few: 'MODELE', many: 'MODELI', other: 'MODELU' },
  },
  es: {
    brands: { one: 'MARCA', other: 'MARCAS' },
    dealerLocations: { one: 'CONCESIONARIO', other: 'CONCESIONARIOS' },
    countries: { one: 'PAÍS', other: 'PAÍSES' },
    models: { one: 'MODELO', other: 'MODELOS' },
  },
  it: {
    brands: { one: 'MARCHIO', other: 'MARCHI' },
    dealerLocations: { one: 'CONCESSIONARIO', other: 'CONCESSIONARI' },
    countries: { one: 'PAESE', other: 'PAESI' },
    models: { one: 'MODELLO', other: 'MODELLI' },
  },
};

export function statLabel(lang: Locale, key: StatKey, n: number): string {
  const forms = STAT_LABELS[lang][key];
  return forms[new Intl.PluralRules(lang).select(n)] ?? forms.other;
}

// Pure part of the dealer import: spreadsheet rows → normalised dealer rows →
// locations grouped by dealer + address. Geocoding happens in the caller.
import type { Sheet } from './xlsx.ts';

export const BRAND_KEYS = ['galeon', 'parker', 'saxdor', 'de-antonio', 'chris-craft'] as const;
export type BrandKey = (typeof BRAND_KEYS)[number];

export interface DealerRow {
  sheet: string;
  /** 1-based row number in the sheet — for the report. */
  line: number;
  brand: BrandKey;
  name: string;
  /** Undefined when the sheet says "NA" or leaves it empty. */
  address?: string;
  /** ISO 3166-1 alpha-2; a cell like "Austria / Germany" gives two. */
  countries: string[];
  website?: string;
  manufacturerUrl?: string;
}

export interface ImportProblem {
  sheet: string;
  line: number;
  message: string;
}

/** Lowercase, no diacritics (ł included), no dots, single spaces. */
export function normKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Spreadsheet spellings (Polish, English, upper case, typos) → ISO code.
const COUNTRY_NAMES: Record<string, string> = {
  albania: 'AL', 'arabia saudyjska': 'SA', 'kingdom of saudi arabia': 'SA', 'saudi arabia': 'SA',
  australia: 'AU', austria: 'AT', germany: 'DE', niemcy: 'DE', bahrain: 'BH', bahrajn: 'BH',
  zea: 'AE', uae: 'AE', 'united arab emirates': 'AE', belgium: 'BE', belgia: 'BE', bonaire: 'BQ',
  brazil: 'BR', brazylia: 'BR', bulgaria: 'BG', canada: 'CA', kanada: 'CA', china: 'CN', chiny: 'CN',
  'hong kong': 'HK', croatia: 'HR', chorwacja: 'HR', colombia: 'CO', kolumbia: 'CO',
  'costa rica': 'CR', curacao: 'CW', cyprus: 'CY', cypr: 'CY', montenegro: 'ME', czarnogora: 'ME',
  'czech republic': 'CZ', czechy: 'CZ', denmark: 'DK', dania: 'DK', 'dominican republic': 'DO',
  dominikana: 'DO', egypt: 'EG', egipt: 'EG', estonia: 'EE', finland: 'FI', finlandia: 'FI',
  france: 'FR', francja: 'FR', philippines: 'PH', filipiny: 'PH', greece: 'GR', grecja: 'GR',
  guadeloupe: 'GP', guatemala: 'GT', honduras: 'HN', hungary: 'HU', wegry: 'HU', spain: 'ES',
  hiszpania: 'ES', netherlands: 'NL', holandia: 'NL', india: 'IN', indie: 'IN', indonesia: 'ID',
  indonezja: 'ID', thailand: 'TH', tajlandia: 'TH', ireland: 'IE', irlandia: 'IE', israel: 'IL',
  izrael: 'IL', italy: 'IT', wlochy: 'IT', japan: 'JP', japonia: 'JP', jordan: 'JO', jordania: 'JO',
  kazakhstan: 'KZ', kazachstan: 'KZ', korea: 'KR', 'korea pld': 'KR', 'south korea': 'KR',
  qatar: 'QA', katar: 'QA', kuwait: 'KW', kuwejt: 'KW', lebanon: 'LB', liban: 'LB',
  lithuania: 'LT', litwa: 'LT', luxembourg: 'LU', luxemburg: 'LU', luksemburg: 'LU', latvia: 'LV',
  lotwa: 'LV', morocco: 'MA', marocco: 'MA', maroko: 'MA', mexico: 'MX', meksyk: 'MX',
  'north macedonia': 'MK', 'macedonia pln': 'MK', maldives: 'MV', malediwy: 'MV', malaysia: 'MY',
  malezja: 'MY', malta: 'MT', mauritius: 'MU', monaco: 'MC', monako: 'MC', nicaragua: 'NI',
  norway: 'NO', norwegia: 'NO', 'new zealand': 'NZ', 'new zeland': 'NZ', 'nowa zelandia': 'NZ',
  nigeria: 'NG', oman: 'OM', panama: 'PA', poland: 'PL', polska: 'PL', portugal: 'PT',
  portugalia: 'PT', romania: 'RO', rumunia: 'RO', serbia: 'RS', seychelles: 'SC', seszele: 'SC',
  singapore: 'SG', singapur: 'SG', slovakia: 'SK', slowacja: 'SK', slovenia: 'SI', slowenia: 'SI',
  scotland: 'GB', 'sint maarten': 'SX', sweden: 'SE', szwecja: 'SE', switzerland: 'CH',
  szwajcaria: 'CH', taiwan: 'TW', tajwan: 'TW', turkey: 'TR', turcja: 'TR',
  'turks and caicos': 'TC', usa: 'US', 'united states of america': 'US', 'united states': 'US',
  'united kingdom': 'GB', 'wlk brytania': 'GB', 'wielka brytania': 'GB', ukraine: 'UA',
  ukraina: 'UA', uruguay: 'UY', urugwaj: 'UY', vietnam: 'VN', wietnam: 'VN',
};

/** "Austria / Germany" → ['AT', 'DE']; unknown names throw (the report lists them). */
export function countryCodes(cell: string): string[] {
  return cell.split('/').map((part) => {
    const code = COUNTRY_NAMES[normKey(part)];
    if (!code) throw new Error(`unknown country "${part.trim()}"`);
    return code;
  });
}

export function brandKey(value: string): BrandKey {
  const key = normKey(value).replace(/\s+/g, '-');
  if ((BRAND_KEYS as readonly string[]).includes(key)) return key as BrandKey;
  throw new Error(`unknown brand "${value}"`);
}

const missing = (v: string | undefined) => !v || /^(na|n\/a|-|brak)$/i.test(v.trim());

/** Adds https:// to bare domains; anything that still is not an http(s) URL is dropped. */
export function normUrl(value: string | undefined): string | undefined {
  if (missing(value)) return undefined;
  const v = value!.trim();
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Header-driven: each sheet may order or name its link columns differently. */
function columns(header: Record<string, string>) {
  const find = (test: (h: string) => boolean) => Object.entries(header).find(([, h]) => test(normKey(h)))?.[0];
  return {
    country: find((h) => h === 'kraj'),
    brand: find((h) => h === 'producent'),
    name: find((h) => h.includes('nazwa')),
    address: find((h) => h.includes('adres')),
    website: find((h) => h.includes('link') && h.includes('dealer')),
    manufacturerUrl: find((h) => h.includes('link') && h.includes('stronie')),
  };
}

export function readDealerRows(sheets: Sheet[]): { rows: DealerRow[]; problems: ImportProblem[] } {
  const rows: DealerRow[] = [];
  const problems: ImportProblem[] = [];
  for (const sheet of sheets) {
    const [header, ...body] = sheet.rows;
    if (!header) continue;
    const col = columns(header);
    if (!col.country || !col.name) {
      problems.push({ sheet: sheet.name, line: 1, message: 'header without KRAJ / NAZWA DEALERA — sheet skipped' });
      continue;
    }
    body.forEach((cells, i) => {
      const line = i + 2;
      const name = cells[col.name!];
      const country = cells[col.country!];
      if (!name && !country) return; // empty row
      try {
        if (!name) throw new Error('missing dealer name');
        if (!country) throw new Error('missing country');
        rows.push({
          sheet: sheet.name,
          line,
          brand: brandKey((col.brand && cells[col.brand]) || sheet.name),
          name,
          address: missing(cells[col.address ?? '']) ? undefined : cells[col.address!],
          countries: countryCodes(country),
          website: normUrl(col.website && cells[col.website]),
          manufacturerUrl: normUrl(col.manufacturerUrl && cells[col.manufacturerUrl]),
        });
      } catch (err) {
        problems.push({ sheet: sheet.name, line, message: err instanceof Error ? err.message : String(err) });
      }
    });
  }
  return { rows, problems };
}

export interface LocationGroup {
  name: string;
  address?: string;
  /** Countries named in the rows (where the dealer sells), in first-seen order. */
  countries: string[];
  brandKeys: BrandKey[];
  website?: string;
  manufacturerUrl?: string;
  rows: DealerRow[];
}

/**
 * One location per dealer name + address. Rows without an address cannot be
 * merged by place, so they group per dealer + country instead.
 */
export function groupLocations(rows: DealerRow[]): LocationGroup[] {
  const groups = new Map<string, LocationGroup>();
  for (const row of rows) {
    const key = row.address
      ? `${normKey(row.name)}|${normKey(row.address)}`
      : `${normKey(row.name)}|-|${row.countries.join(',')}`;
    let g = groups.get(key);
    if (!g) {
      g = { name: row.name, address: row.address, countries: [], brandKeys: [], rows: [] };
      groups.set(key, g);
    }
    for (const c of row.countries) if (!g.countries.includes(c)) g.countries.push(c);
    if (!g.brandKeys.includes(row.brand)) g.brandKeys.push(row.brand);
    g.website ??= row.website;
    g.manufacturerUrl ??= row.manufacturerUrl;
    g.rows.push(row);
  }
  for (const g of groups.values()) g.brandKeys.sort((a, b) => BRAND_KEYS.indexOf(a) - BRAND_KEYS.indexOf(b));
  return [...groups.values()];
}

export function slug(value: string): string {
  return normKey(value)
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

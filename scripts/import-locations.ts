// Dealer spreadsheet → src/data/locations.json (docs/kontrakt-locations.md).
//
//   node scripts/import-locations.ts "docs/client/MAPA DEALERÓW.xlsx" [--offline]
//
// Reads every sheet (one per brand), normalises countries and links, merges
// the same dealer at the same address across brands and countries, geocodes
// each address once with OpenStreetMap Nominatim (1 request/s, results cached
// in scripts/import-locations/geocode-cache.json and committed, so a re-run
// only asks for new addresses) and writes the JSON. Manual coordinates for
// addresses Nominatim cannot find: scripts/import-locations/overrides.json.
// Everything that needs a human lands in docs/locations-import-report.md.
// --offline: cache and overrides only, no network.
import fs from 'node:fs';
import path from 'node:path';
import { groupLocations, readDealerRows, slug, type LocationGroup } from './import-locations/normalize.ts';
import { readXlsx } from './import-locations/xlsx.ts';

interface Geo {
  lat: number;
  lng: number;
  /** ISO 3166-1 alpha-2, upper case. */
  country: string;
  city?: string;
  /** 'address' = the full address matched; 'partial' = only its tail (city/region). */
  precision: 'address' | 'partial';
}

const DIR = path.resolve('scripts/import-locations');
const CACHE_FILE = path.join(DIR, 'geocode-cache.json');
const OVERRIDES_FILE = path.join(DIR, 'overrides.json');
const OUT = path.resolve('src/data/locations.json');
const REPORT = path.resolve('docs/locations-import-report.md');
// Nominatim policy: identify the application; no personal contact details.
const USER_AGENT = 'herev-yachts-import-locations/1.0 (one-off dealer import)';

const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith('--'));
const offline = args.includes('--offline');
if (!input) throw new Error('Usage: node scripts/import-locations.ts <dealers.xlsx> [--offline]');

const readJson = <T>(file: string, fallback: T): T => (fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as T) : fallback);
const cache = readJson<Record<string, Geo>>(CACHE_FILE, {});
const overrides = readJson<Record<string, Geo>>(OVERRIDES_FILE, {});
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface NominatimHit {
  lat: string;
  lon: string;
  address?: Record<string, string>;
}

let lastRequest = 0;
async function nominatim(q: string, countries?: string[]): Promise<NominatimHit | undefined> {
  const wait = lastRequest + 1100 - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequest = Date.now();
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', q);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('limit', '1');
  url.searchParams.set('accept-language', 'en');
  if (countries?.length) url.searchParams.set('countrycodes', countries.join(',').toLowerCase());
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`Nominatim ${res.status} for "${q}"`);
  const hits = (await res.json()) as NominatimHit[];
  return hits[0];
}

function toGeo(hit: NominatimHit, precision: Geo['precision']): Geo | undefined {
  const a = hit.address ?? {};
  const country = a.country_code?.toUpperCase();
  if (!country) return undefined;
  return {
    lat: Math.round(Number(hit.lat) * 1e5) / 1e5,
    lng: Math.round(Number(hit.lon) * 1e5) / 1e5,
    country,
    city: a.city ?? a.town ?? a.village ?? a.municipality ?? a.suburb ?? a.county ?? a.state,
    precision,
  };
}

/**
 * Full address in the dealer's countries, then anywhere (an office abroad),
 * then the address with leading parts dropped (street → city) in its
 * countries; for addresses without commas, its last words (where the town
 * and postcode usually are). No search by dealer name: when the sheet puts
 * an address under the wrong country, a name match pins a random place in
 * that country — better reported than wrong.
 */
async function geocode(address: string, countries: string[]): Promise<Geo | undefined> {
  const full = (await nominatim(address, countries)) ?? (await nominatim(address));
  if (full) return toGeo(full, 'address');
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean);
  for (let i = 1; i < parts.length; i++) {
    const hit = await nominatim(parts.slice(i).join(', '), countries);
    if (hit) return toGeo(hit, 'partial');
  }
  const words = address.replace(/,/g, ' ').split(/\s+/).filter(Boolean);
  for (const n of [3, 2]) {
    if (words.length <= n) continue;
    const tail = words.slice(-n);
    // Postcode fragments alone ("SO21 1F") match random places — need a town-like word.
    if (!tail.some((w) => /^\p{L}{4,}$/u.test(w))) continue;
    const hit = await nominatim(tail.join(' '), countries);
    if (hit) return toGeo(hit, 'partial');
  }
  return undefined;
}

// Nominatim reports the sovereign state for these territories; the sheet uses
// the territory's own code, which is what the site's country pages are about.
const SOVEREIGN: Record<string, string> = {
  HK: 'CN', MO: 'CN', BQ: 'NL', CW: 'NL', SX: 'NL', AW: 'NL', GP: 'FR', MQ: 'FR', MF: 'FR',
  BL: 'FR', RE: 'FR', GF: 'FR', YT: 'FR', PF: 'FR', NC: 'FR', TC: 'GB', KY: 'GB', VG: 'GB',
  BM: 'GB', GI: 'GB', PR: 'US', VI: 'US', GU: 'US',
};

/** The geocoded country, or the sheet's territory when the geocoder named its sovereign state. */
function physicalCountry(geo: Geo, sheetCountries: string[]): string {
  if (sheetCountries.includes(geo.country)) return geo.country;
  return sheetCountries.find((c) => SOVEREIGN[c] === geo.country) ?? geo.country;
}

const cacheKey = (g: LocationGroup) => `${g.address}|${g.countries.join(',')}`;

// ---------------------------------------------------------------------------

const { rows, problems } = readDealerRows(readXlsx(fs.readFileSync(input)));
const groups = groupLocations(rows);
const toGeocode = groups.filter((g) => g.address && !overrides[g.address] && !cache[cacheKey(g)]);
console.log(`${rows.length} rows → ${groups.length} locations; ${toGeocode.length} addresses to geocode${offline ? ' (offline: skipped)' : ''}`);

if (!offline) {
  let n = 0;
  for (const g of toGeocode) {
    n++;
    try {
      const geo = await geocode(g.address!, g.countries);
      if (geo) {
        cache[cacheKey(g)] = geo;
        fs.writeFileSync(CACHE_FILE, `${JSON.stringify(cache, null, 2)}\n`); // resumable
      }
      console.log(`[${n}/${toGeocode.length}] ${geo ? `${geo.precision.padEnd(7)} ${geo.country}` : 'NOT FOUND '} ${g.name} — ${g.address}`);
    } catch (err) {
      console.error(`[${n}/${toGeocode.length}] error ${g.name}: ${err instanceof Error ? err.message : err}`);
    }
  }
}

interface Out {
  id: string;
  name: string;
  country: string;
  city?: string;
  address?: string;
  lat?: number;
  lng?: number;
  brandKeys: string[];
  servedCountries?: string[];
  website?: string;
  manufacturerUrl?: string;
}

const unresolved: LocationGroup[] = [];
const partial: Array<[LocationGroup, Geo]> = [];
const abroad: Array<[LocationGroup, Geo]> = [];

const built = groups.map((g) => {
  const found = g.address ? (overrides[g.address] ?? cache[cacheKey(g)]) : undefined;
  // A partial match without a town is the middle of a country or region — no pin is better.
  const geo = found && (found.precision === 'address' || found.city || overrides[g.address!]) ? found : undefined;
  if (g.address && !geo) unresolved.push(g);
  if (geo?.precision === 'partial' && !overrides[g.address!]) partial.push([g, geo]);
  const physical = geo ? physicalCountry(geo, g.countries) : undefined;
  if (geo && physical && !g.countries.includes(physical)) abroad.push([g, geo]);
  const country = physical ?? g.countries[0]!;
  const served = g.countries.filter((c) => c !== country);
  const out: Out = {
    id: '',
    name: g.name,
    country,
    city: geo?.city,
    address: g.address,
    lat: geo?.lat,
    lng: geo?.lng,
    brandKeys: g.brandKeys,
    servedCountries: served.length ? served : undefined,
    website: g.website,
    manufacturerUrl: g.manufacturerUrl,
  };
  return out;
});

// Stable ids: dealer-country, numbered when a dealer has several places in one country.
built.sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name) || (a.city ?? '').localeCompare(b.city ?? '') || (a.address ?? '').localeCompare(b.address ?? ''));
const used = new Map<string, number>();
for (const l of built) {
  const base = `${slug(l.name)}-${l.country.toLowerCase()}`;
  const n = (used.get(base) ?? 0) + 1;
  used.set(base, n);
  l.id = n === 1 ? base : `${base}-${n}`;
}

// Drop undefined keys so the JSON stays tidy.
const clean = built.map((l) => Object.fromEntries(Object.entries(l).filter(([, v]) => v !== undefined)));
fs.writeFileSync(OUT, `${JSON.stringify(clean, null, 2)}\n`);

const where = (g: LocationGroup) => g.rows.map((r) => `${r.sheet}:${r.line}`).join(', ');
const pinned = built.filter((l) => l.lat !== undefined).length;
const report = [
  '# Import dealerów — raport',
  '',
  `Źródło: \`${path.basename(input)}\`. Wygenerowane przez \`scripts/import-locations.ts\` — nie edytować ręcznie.`,
  `Współrzędne: © OpenStreetMap contributors (Nominatim), ręczne poprawki w \`scripts/import-locations/overrides.json\`.`,
  '',
  `- Wierszy: ${rows.length}, lokalizacji po scaleniu: ${built.length}, z pinezką: ${pinned}`,
  `- Krajów (z obsługiwanymi): ${new Set(built.flatMap((l) => [l.country, ...(l.servedCountries ?? [])])).size}`,
  '',
  `## Wiersze odrzucone (${problems.length})`,
  '',
  ...(problems.length ? problems.map((p) => `- ${p.sheet}:${p.line} — ${p.message}`) : ['Brak.']),
  '',
  `## Adres nieznaleziony — brak pinezki (${unresolved.length})`,
  '',
  'Do poprawy: dopisać współrzędne w `overrides.json` (klucz = adres jak w arkuszu) albo poprawić adres w arkuszu.',
  '',
  ...(unresolved.length ? unresolved.map((g) => `- ${g.name} — „${g.address}” (${where(g)})`) : ['Brak.']),
  '',
  `## Pinezka przybliżona — dopasowane tylko miasto/region (${partial.length})`,
  '',
  ...(partial.length ? partial.map(([g, geo]) => `- ${g.name} — „${g.address}” → ${geo.city ?? '?'}, ${geo.country} (${where(g)})`) : ['Brak.']),
  '',
  `## Adres w innym kraju niż w arkuszu (${abroad.length})`,
  '',
  'Zwykle biuro obsługujące kraj z zagranicy (dealer trafia też na strony obsługiwanych krajów). Sprawdzić, czy geokoder nie pomylił miejsca.',
  '',
  ...(abroad.length ? abroad.map(([g, geo]) => `- ${g.name} — arkusz: ${g.countries.join(', ')}; adres: ${geo.city ?? '?'}, ${geo.country} (${where(g)})`) : ['Brak.']),
  '',
  `## Bez adresu w arkuszu — tylko na liście kraju (${built.filter((l) => !l.address).length})`,
  '',
  ...built.filter((l) => !l.address).map((l) => `- ${l.name} — ${l.country}`),
  '',
].join('\n');
fs.writeFileSync(REPORT, report);
console.log(`\n${built.length} locations (${pinned} pinned) → ${path.relative(process.cwd(), OUT)}; report → ${path.relative(process.cwd(), REPORT)}`);

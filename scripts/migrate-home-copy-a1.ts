// A1 (docs/a1-przekaz.md): homepage copy in line with the P15 model — no
// buyer representation or negotiation, no unverifiable claims — in all four
// languages, and the removed fields (typed-in figures, image caption) unset.
// Changes only the fields listed here; images and everything else stay.
// Safe to re-run: bullets are found by their current English text.
//
//   npx sanity exec scripts/migrate-home-copy-a1.ts --with-user-token -- --dataset production [--dry-run]

import { getCliClient } from 'sanity/cli';
import { HOME_PAGE_ID } from '../src/sanity/documentIds';

type Lang = 'en' | 'pl' | 'es' | 'it';
type Copy = Record<Lang, string>;

const args = process.argv.slice(2);
const dataset = args[args.indexOf('--dataset') + 1];
if (!args.includes('--dataset') || !dataset) throw new Error('Pass --dataset <name>');
const dryRun = args.includes('--dry-run');
const client = getCliClient({ apiVersion: '2026-08-24' }).withConfig({ dataset });

/** A multilingual field value (sanity-plugin-internationalized-array). */
const localized = (type: 'String' | 'Text', copy: Copy) =>
  (Object.keys(copy) as Lang[]).map((language) => ({
    _key: language,
    _type: `internationalizedArray${type}Value`,
    language,
    value: copy[language],
  }));

const FIELDS: Record<string, ReturnType<typeof localized>> = {
  'hero.subtext': localized('Text', {
    en: 'Independent advice and five premium yacht brands side by side — from first idea to the right dealer.',
    pl: 'Niezależna porada i pięć marek premium obok siebie — od pierwszego pomysłu do właściwego dealera.',
    es: 'Asesoramiento independiente y cinco marcas de yates premium lado a lado: de la primera idea al concesionario adecuado.',
    it: 'Consulenza indipendente e cinque marchi di yacht premium a confronto: dalla prima idea al concessionario giusto.',
  }),
  'intro.eyebrow': localized('String', { en: 'HEREV', pl: 'HEREV', es: 'HEREV', it: 'HEREV' }),
  'intro.heading': localized('Text', {
    en: 'Yacht advisory. Side-by-side comparison. Official dealers.',
    pl: 'Doradztwo. Porównanie marek. Oficjalni dealerzy.',
    es: 'Asesoramiento náutico. Comparación lado a lado. Concesionarios oficiales.',
    it: 'Consulenza nautica. Confronto diretto. Concessionari ufficiali.',
  }),
  'intro.body': localized('Text', {
    en: 'Herev helps you choose between Galeon, Parker, Saxdor, De Antonio and Chris-Craft — with an advisor who knows every model, and a direct line to the official dealer in your country.',
    pl: 'Herev pomaga wybrać między Galeonem, Parkerem, Saxdorem, De Antonio i Chris-Craftem — z doradcą, który zna każdy model, i bezpośrednim kontaktem z oficjalnym dealerem w Twoim kraju.',
    es: 'Herev te ayuda a elegir entre Galeon, Parker, Saxdor, De Antonio y Chris-Craft, con un asesor que conoce cada modelo y contacto directo con el concesionario oficial de tu país.',
    it: 'Herev ti aiuta a scegliere tra Galeon, Parker, Saxdor, De Antonio e Chris-Craft, con un consulente che conosce ogni modello e un contatto diretto con il concessionario ufficiale del tuo paese.',
  }),
  'advisory.represent.heading': localized('Text', {
    en: 'Already chosen your yacht and know exactly what you want? We’ll take it from here.',
    pl: 'Masz już wybrany jacht i dokładnie wiesz, czego chcesz? Resztą zajmiemy się my.',
    es: '¿Ya has elegido tu yate y sabes exactamente lo que quieres? Nosotros nos encargamos del resto.',
    it: 'Hai già scelto il tuo yacht e sai esattamente cosa vuoi? Al resto pensiamo noi.',
  }),
  'shipyards.heading': localized('String', {
    en: 'FIVE LEADING SHIPYARDS',
    pl: 'PIĘĆ WIODĄCYCH STOCZNI',
    es: 'CINCO ASTILLEROS DE REFERENCIA',
    it: 'CINQUE CANTIERI DI RIFERIMENTO',
  }),
  'statement.body': localized('Text', {
    en: 'Buying a yacht is complex. We make it simpler: compare the brands honestly, ask an advisor anything, and meet the right official dealer when you are ready.',
    pl: 'Zakup jachtu jest złożony. Upraszczamy go: uczciwe porównanie marek, doradca na każde pytanie i właściwy oficjalny dealer, gdy będziesz gotów.',
    es: 'Comprar un yate es complejo. Lo hacemos más sencillo: compara las marcas con honestidad, pregunta lo que quieras a un asesor y conoce al concesionario oficial adecuado cuando estés listo.',
    it: 'Acquistare uno yacht è complesso. Lo rendiamo più semplice: confronta i marchi in modo onesto, chiedi qualsiasi cosa a un consulente e incontra il concessionario ufficiale giusto quando sei pronto.',
  }),
  'network.heading': localized('String', {
    en: 'Official dealers wherever you sail.',
    pl: 'Oficjalni dealerzy tam, gdzie pływasz.',
    es: 'Concesionarios oficiales allí donde navegues.',
    it: 'Concessionari ufficiali ovunque navighi.',
  }),
  'network.body': localized('Text', {
    en: 'Every location on our map is an official dealer of the brands it carries — listed by the shipyards themselves. Your advisor introduces you to the right one.',
    pl: 'Każda lokalizacja na mapie to oficjalny dealer marek, które prowadzi — z listy samych stoczni. Doradca przedstawi Cię właściwemu.',
    es: 'Cada ubicación de nuestro mapa es un concesionario oficial de las marcas que ofrece, según las listas de los propios astilleros. Tu asesor te presentará al adecuado.',
    it: 'Ogni sede sulla nostra mappa è un concessionario ufficiale dei marchi che tratta, secondo gli elenchi dei cantieri stessi. Il tuo consulente ti presenterà quello giusto.',
  }),
};

// Advisory bullets, matched by their English lead.
const REMOVE_BULLET = { block: 'advise', enLead: 'Secure better terms' };
const REPLACE_BULLETS: Array<{ block: 'advise' | 'represent'; enLead: string; lead?: Copy; rest: Copy }> = [
  {
    block: 'advise',
    enLead: 'Oversee the full process',
    lead: { en: 'Stay supported', pl: 'Bądź pod opieką', es: 'Cuenta con apoyo', it: 'Sentiti seguito' },
    rest: {
      en: 'until the handover — your advisor answers every question along the way.',
      pl: 'aż do przekazania jachtu — doradca odpowie na każde pytanie po drodze.',
      es: 'hasta la entrega: tu asesor responde a cada pregunta por el camino.',
      it: 'fino alla consegna: il tuo consulente risponde a ogni domanda lungo il percorso.',
    },
  },
  {
    block: 'represent',
    enLead: 'Inspect the yacht in person',
    rest: {
      en: 'at an official dealer near you, or at the next boat show.',
      pl: 'u oficjalnego dealera w pobliżu albo na najbliższych targach.',
      es: 'en un concesionario oficial cerca de ti o en el próximo salón náutico.',
      it: 'presso un concessionario ufficiale vicino a te o al prossimo salone nautico.',
    },
  },
];

const UNSET = ['intro.stats', 'network.countriesLabel', 'network.stats', 'network.imageCaption'];

interface Bullet {
  _key: string;
  lead?: Array<{ language: string; value: string }>;
}
const enOf = (b: Bullet) => b.lead?.find((v) => v.language === 'en')?.value?.trim();

const doc = await client.getDocument(HOME_PAGE_ID);
if (!doc) throw new Error(`${dataset}: ${HOME_PAGE_ID} does not exist — run scripts/migrate-home-page.ts first`);
const bullets = (block: string) => ((doc.advisory as Record<string, { bullets?: Bullet[] }> | undefined)?.[block]?.bullets ?? []);

const set: Record<string, unknown> = { ...FIELDS };
for (const r of REPLACE_BULLETS) {
  const bullet = bullets(r.block).find((b) => enOf(b) === r.enLead || (r.lead && enOf(b) === r.lead.en));
  if (!bullet) {
    console.warn(`  ! advisory.${r.block}: no bullet "${r.enLead}" — skipped`);
    continue;
  }
  const at = `advisory.${r.block}.bullets[_key=="${bullet._key}"]`;
  if (r.lead) set[`${at}.lead`] = localized('String', r.lead);
  set[`${at}.rest`] = localized('Text', r.rest);
}
const removed = bullets(REMOVE_BULLET.block).find((b) => enOf(b) === REMOVE_BULLET.enLead);
const unset = [...UNSET, ...(removed ? [`advisory.${REMOVE_BULLET.block}.bullets[_key=="${removed._key}"]`] : [])];

console.log(`${dataset}: ${HOME_PAGE_ID}`);
console.log(`  set:   ${Object.keys(set).join(', ')}`);
console.log(`  unset: ${unset.join(', ')}`);
if (dryRun) {
  console.log('  --dry-run: nothing written');
} else {
  await client.patch(HOME_PAGE_ID).set(set).unset(unset).commit();
  console.log('  done — the published document changed; the Sanity webhook rebuilds the site');
}

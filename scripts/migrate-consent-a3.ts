// A3: the enquiry form's consent names the dealer as a recipient (P21) — sets
// "Formularz: zgoda na kontakt i politykę prywatności" in the four UI-text
// documents to the wording now in src/lib/i18n-strings.ts. Nothing else changes.
//
//   npx sanity exec scripts/migrate-consent-a3.ts --with-user-token -- --dataset production [--dry-run]

import { getCliClient } from 'sanity/cli';
import { LOCALES } from '../src/lib/i18n';
import { getTranslations } from '../src/lib/i18n-strings';
import { uiStringsId } from '../src/sanity/documentIds';

const args = process.argv.slice(2);
const dataset = args[args.indexOf('--dataset') + 1];
if (!args.includes('--dataset') || !dataset) throw new Error('Pass --dataset <name>');
const dryRun = args.includes('--dry-run');
const client = getCliClient({ apiVersion: '2026-08-24' }).withConfig({ dataset });

for (const locale of LOCALES) {
  const id = uiStringsId(locale);
  const doc = await client.getDocument(id);
  if (!doc) throw new Error(`${dataset}: ${id} does not exist`);
  const next = getTranslations(locale).yachtPage.privacyCheckbox;
  const current = (doc.yachtPage as { privacyCheckbox?: string } | undefined)?.privacyCheckbox;
  if (current === next) {
    console.log(`  ${id}: already up to date`);
    continue;
  }
  console.log(`  ${id}:\n    was: ${current}\n    now: ${next}`);
  if (!dryRun) await client.patch(id).set({ 'yachtPage.privacyCheckbox': next }).commit();
}
console.log(dryRun ? '--dry-run: nothing written' : 'done — the Sanity webhook rebuilds the site');

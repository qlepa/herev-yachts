// Creates DRAFT text pages (privacy policy, cookie policy) in all four
// languages from the templates in scripts/text-pages/. Drafts are invisible on
// the site until someone publishes them in the Studio — the client's lawyer
// fills in the [■ …] placeholders first (docs/launch-checklist.md §5).
//
//   npx sanity exec scripts/seed-text-pages.ts --with-user-token -- --dataset development
//
// Existing documents (draft or published) are left alone; --replace
// overwrites the drafts with the template version.

import { randomUUID } from 'node:crypto';
import { getCliClient } from 'sanity/cli';
import { LOCALES } from '../src/lib/i18n';
import { TEMPLATES, type Block } from './text-pages/templates';

const args = process.argv.slice(2);
const dataset = args[args.indexOf('--dataset') + 1];
if (!args.includes('--dataset') || !dataset) throw new Error('Pass --dataset <name>');
const replace = args.includes('--replace');

const client = getCliClient({ apiVersion: '2026-08-24' }).withConfig({ dataset });
const key = () => randomUUID().slice(0, 12);

/** Template blocks → Portable Text. */
function portableText(blocks: Block[]) {
  return blocks.flatMap((b) => {
    const span = (text: string) => ({ _type: 'span', _key: key(), text, marks: [] });
    if (b.type === 'list') {
      return b.items.map((text) => ({ _type: 'block', _key: key(), style: 'normal', listItem: 'bullet', level: 1, markDefs: [], children: [span(text)] }));
    }
    return [{ _type: 'block', _key: key(), style: b.type === 'p' ? 'normal' : b.type, markDefs: [], children: [span(b.text)] }];
  });
}

const today = new Date().toISOString().slice(0, 10);

for (const purpose of ['privacy', 'cookies'] as const) {
  for (const locale of LOCALES) {
    const id = `textPage-${purpose}-${locale}`;
    const existing = await client.fetch<string[]>('*[_id in [$id, "drafts." + $id]]._id', { id });
    if (existing.length && !replace) {
      console.log(`${dataset}: ${id} exists (${existing.join(', ')}) — skipped`);
      continue;
    }
    const t = TEMPLATES[purpose][locale];
    await client.createOrReplace({
      _id: `drafts.${id}`,
      _type: 'textPage',
      title: t.title,
      slug: { _type: 'slug', current: t.slug },
      purpose,
      locale,
      updatedAt: today,
      body: portableText(t.body),
      ...(locale !== 'en' && {
        // The English version may still be a draft: a weak reference that
        // becomes a normal one when both are published.
        translationOf: {
          _type: 'reference',
          _ref: `textPage-${purpose}-en`,
          _weak: true,
          _strengthenOnPublish: { type: 'textPage' },
        },
      }),
    });
    console.log(`${dataset}: drafts.${id} written`);
  }
}

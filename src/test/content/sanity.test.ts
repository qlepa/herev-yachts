import { describe, expect, test } from 'vitest';
import { LOCALES } from '../../lib/i18n';
import { loadQuery } from '../../lib/server/cms/client';
import { toHomePage } from '../../lib/server/cms/home';
import { toSiteSettings } from '../../lib/server/cms/settings';
import { readUiStrings } from '../../lib/server/cms/uiStrings';
import { HOME_PAGE_ID, SITE_SETTINGS_ID, uiStringsId } from '../../sanity/documentIds';

/**
 * Health of the live, published Sanity content (docs/testing-strategy.md
 * §3 L6). Nightly only — `pnpm test:content` needs the read token. A failure
 * here names what an editor has to fix in the Studio.
 */
const published = <T>(query: string, params: Record<string, unknown> = {}) => loadQuery<T>(query, params, false);

describe('single-instance documents', () => {
  test.each(LOCALES)('uiStrings-%s: every text of the spec is filled', async (locale) => {
    const doc = await published<unknown>('*[_id == $id][0]', { id: uiStringsId(locale) });
    expect(doc, `${uiStringsId(locale)} does not exist`).toBeTruthy();
    const missing: string[] = [];
    readUiStrings(doc, missing);
    expect(missing).toEqual([]);
  });

  test.each(LOCALES)('homePage is complete in %s', async (locale) => {
    const doc = await published<unknown>('*[_id == $id][0]', { id: HOME_PAGE_ID });
    expect(() => toHomePage(doc, locale, false)).not.toThrow();
  });

  test('siteSettings has the e-mail and title suffix', async () => {
    const doc = await published<Parameters<typeof toSiteSettings>[0]>('*[_id == $id][0]', { id: SITE_SETTINGS_ID });
    expect(() => toSiteSettings(doc, false)).not.toThrow();
  });
});

interface PostRow {
  id: string;
  locale: string;
  slug?: string;
  title?: string;
  translationOf?: string;
  description?: string;
}

describe('blog posts', async () => {
  const posts = await published<PostRow[]>(
    `*[_type == "post"] { "id": _id, locale, "slug": slug.current, title,
      "translationOf": translationOf._ref, "description": coalesce(seo.description, excerpt) }`,
  );
  const byId = new Map(posts.map((p) => [p.id, p]));
  const label = (p: PostRow) => `${p.locale}/${p.slug ?? '(no slug)'} (${p.id})`;

  /** Rows sharing `key` within one locale, as "key: a, b". */
  function duplicates(key: (p: PostRow) => string | undefined): string[] {
    const groups = new Map<string, PostRow[]>();
    for (const p of posts) {
      const k = key(p);
      if (k) groups.set(`${p.locale}|${k}`, [...(groups.get(`${p.locale}|${k}`) ?? []), p]);
    }
    return [...groups].filter(([, g]) => g.length > 1).map(([k, g]) => `${k}: ${g.map(label).join(', ')}`);
  }

  test('every post has a locale of the site, a slug and a title', () => {
    const broken = posts.filter((p) => !LOCALES.includes(p.locale as never) || !p.slug || !p.title?.trim());
    expect(broken.map(label)).toEqual([]);
  });

  test('slugs are unique within a language (one would shadow the other)', () => {
    expect(duplicates((p) => p.slug)).toEqual([]);
  });

  test('translationOf points to an existing English original that is not itself a translation', () => {
    const broken = posts
      .filter((p) => p.translationOf)
      .filter((p) => {
        const original = byId.get(p.translationOf!);
        return !original || original.locale !== 'en' || original.translationOf;
      });
    expect(broken.map(label)).toEqual([]);
  });

  test('a translation group has at most one post per language (hreflang must be unambiguous)', () => {
    expect(duplicates((p) => p.translationOf ?? p.id)).toEqual([]);
  });

  test('meta descriptions are present and unique within a language', () => {
    expect(posts.filter((p) => !p.description?.trim()).map(label)).toEqual([]);
    expect(duplicates((p) => p.description?.trim())).toEqual([]);
  });
});

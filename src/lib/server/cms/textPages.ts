import { stegaClean } from '@sanity/client/stega';
import type { Locale } from '../../i18n';
import type { TextPageLink, TextPagePurpose } from '../../textPages';
import { client, loadQuery } from './client';

export type { TextPageLink };

export interface TextPage extends TextPageLink {
  body: unknown[];
  updatedAt: string;
  seo?: { title?: string; description?: string };
  /** Every language version of this page, itself included. */
  translations: Array<{ locale: Locale; slug: string }>;
}

const LINK_FIELDS = `locale, "slug": slug.current, title, purpose`;

const PURPOSE_ORDER: TextPagePurpose[] = ['privacy', 'cookies', 'terms', 'other'];

/** Link values end up in hrefs and logic; titles are display text and keep stega for the preview. */
function cleanLink<T extends TextPageLink>(page: T): T {
  return {
    ...page,
    locale: stegaClean(page.locale),
    slug: stegaClean(page.slug),
    purpose: stegaClean(page.purpose) ?? 'other',
  };
}

/** Footer order: privacy, cookies, terms, then the rest by title. */
export function sortTextPages<T extends TextPageLink>(pages: T[]): T[] {
  return [...pages].sort(
    (a, b) =>
      PURPOSE_ORDER.indexOf(a.purpose) - PURPOSE_ORDER.indexOf(b.purpose) ||
      stegaClean(a.title).localeCompare(stegaClean(b.title), a.locale),
  );
}

let buildCache: Promise<TextPageLink[]> | undefined;

/** Text pages of every language; one query for the whole build, per request on the CMS. */
export function loadTextPageLinks(page: { isPrerendered: boolean; draftMode: boolean }): Promise<TextPageLink[]> {
  const fetch = (draftMode: boolean) =>
    loadQuery<TextPageLink[]>(`*[_type == "textPage" && defined(slug.current)] {${LINK_FIELDS}}`, {}, draftMode).then(
      (pages) => sortTextPages(pages.map(cleanLink)),
    );
  if (!page.isPrerendered) return fetch(page.draftMode);
  buildCache ??= fetch(false);
  return buildCache;
}

/** Route params of every published text page — for getStaticPaths in the production build. */
export async function listTextPageParams(): Promise<Array<{ lang: Locale; slug: string }>> {
  return client.fetch(`*[_type == "textPage" && defined(slug.current)] { "lang": locale, "slug": slug.current }`);
}

export async function getTextPage(locale: Locale, slug: string, draftMode: boolean): Promise<TextPage | null> {
  const page = await loadQuery<TextPage | null>(
    `*[_type == "textPage" && locale == $locale && slug.current == $slug][0] {
      ${LINK_FIELDS},
      body,
      updatedAt,
      seo,
      "translations": *[_type == "textPage" && defined(slug.current)
        && coalesce(translationOf._ref, _id) == coalesce(^.translationOf._ref, ^._id)] {
        locale,
        "slug": slug.current
      }
    }`,
    { locale, slug },
    draftMode,
  );
  if (!page) return null;
  return {
    ...cleanLink(page),
    updatedAt: stegaClean(page.updatedAt),
    translations: stegaClean(page.translations),
  };
}

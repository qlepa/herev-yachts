import { describe, expect, test, vi } from 'vitest';
import { getTextPage, listTextPageParams, loadTextPageLinks, sortTextPages } from './textPages';
import { findTextPage, textPageHref, type TextPageLink } from '../../textPages';
import { client, loadQuery } from './client';

vi.mock('./client', () => ({ client: { fetch: vi.fn() }, loadQuery: vi.fn() }));
const mockedLoadQuery = vi.mocked(loadQuery);

// Invisible characters the way stega appends them to strings in draft mode.
const STEGA = '​‌‍﻿'.repeat(8);

const link = (over: Partial<TextPageLink>): TextPageLink => ({
  locale: 'en',
  slug: 'page',
  title: 'Page',
  purpose: 'other',
  ...over,
});

describe('links', () => {
  test('href, lookup by purpose and language', () => {
    const pages = [link({ locale: 'pl', slug: 'polityka-prywatnosci', purpose: 'privacy' }), link({ purpose: 'privacy', slug: 'privacy' })];
    expect(textPageHref(pages[0])).toBe('/pl/legal/polityka-prywatnosci/');
    expect(findTextPage(pages, 'en', 'privacy')?.slug).toBe('privacy');
    expect(findTextPage(pages, 'en', 'cookies')).toBeUndefined();
    expect(findTextPage(pages, 'it', 'privacy')).toBeUndefined();
  });

  test('footer order: privacy, cookies, terms, then the rest by title', () => {
    const sorted = sortTextPages([
      link({ title: 'Imprint' }),
      link({ title: 'Terms', purpose: 'terms' }),
      link({ title: 'Accessibility' }),
      link({ title: 'Cookies', purpose: 'cookies' }),
      link({ title: 'Privacy', purpose: 'privacy' }),
    ]);
    expect(sorted.map((p) => p.title)).toEqual(['Privacy', 'Cookies', 'Terms', 'Accessibility', 'Imprint']);
  });
});

describe('loaders', () => {
  test('loadTextPageLinks: stega cleaned from slug/locale/purpose, kept in the title; one query per build', async () => {
    mockedLoadQuery.mockResolvedValue([
      { locale: 'pl' + STEGA, slug: 'cookies' + STEGA, title: 'Cookies' + STEGA, purpose: 'cookies' + STEGA },
    ] as never);
    const first = await loadTextPageLinks({ isPrerendered: true, draftMode: false });
    await loadTextPageLinks({ isPrerendered: true, draftMode: false });
    expect(mockedLoadQuery).toHaveBeenCalledTimes(1);
    expect(first[0]).toMatchObject({ locale: 'pl', slug: 'cookies', purpose: 'cookies' });
    expect(first[0].title).toContain(STEGA);

    await loadTextPageLinks({ isPrerendered: false, draftMode: true });
    expect(mockedLoadQuery).toHaveBeenLastCalledWith(expect.any(String), {}, true);
  });

  test('getTextPage: null when missing; cleaned values and translations otherwise', async () => {
    mockedLoadQuery.mockResolvedValueOnce(null);
    expect(await getTextPage('en', 'nope', false)).toBeNull();

    mockedLoadQuery.mockResolvedValueOnce({
      locale: 'es' + STEGA,
      slug: 'privacidad' + STEGA,
      title: 'Privacidad',
      purpose: 'privacy',
      body: [],
      updatedAt: '2026-11-20' + STEGA,
      translations: [{ locale: 'en' + STEGA, slug: 'privacy' + STEGA }],
    });
    const page = await getTextPage('es', 'privacidad', true);
    expect(mockedLoadQuery).toHaveBeenLastCalledWith(expect.any(String), { locale: 'es', slug: 'privacidad' }, true);
    expect(page).toMatchObject({ locale: 'es', slug: 'privacidad', updatedAt: '2026-11-20', translations: [{ locale: 'en', slug: 'privacy' }] });
  });

  test('listTextPageParams reads published pages only (plain client, no draft perspective)', async () => {
    vi.mocked(client.fetch).mockResolvedValueOnce([{ lang: 'en', slug: 'privacy' }] as never);
    expect(await listTextPageParams()).toEqual([{ lang: 'en', slug: 'privacy' }]);
  });
});

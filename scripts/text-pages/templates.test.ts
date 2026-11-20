import { describe, expect, test } from 'vitest';
import { LOCALES } from '../../src/lib/i18n';
import { slugify } from '../../src/sanity/schemaTypes/postType';
import { TEMPLATES } from './templates';

describe('text page templates', () => {
  for (const [purpose, byLocale] of Object.entries(TEMPLATES)) {
    test(`${purpose}: every language has the same structure and a valid slug`, () => {
      const shape = (locale: (typeof LOCALES)[number]) =>
        byLocale[locale].body.map((b) => (b.type === 'list' ? `list:${b.items.length}` : b.type));
      for (const locale of LOCALES) {
        expect(shape(locale), locale).toEqual(shape('en'));
        expect(byLocale[locale].slug).toBe(slugify(byLocale[locale].slug));
      }
    });
  }
});

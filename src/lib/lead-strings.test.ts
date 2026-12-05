import { expect, test } from 'vitest';
import { leadFormStrings } from './lead-strings';
import { getTranslations } from './i18n-strings';
import { LOCALES } from './i18n';

test.each(LOCALES)('%s: every text the form island renders is present', (lang) => {
  const s = leadFormStrings(getTranslations(lang));
  for (const [key, value] of Object.entries(s)) {
    if (key === 'errors') {
      expect(Object.keys(value as object).length).toBeGreaterThan(0);
      for (const msg of Object.values(value as Record<string, string>)) expect(msg).not.toBe('');
    } else {
      expect(value, key).toEqual(expect.any(String));
      expect(value, key).not.toBe('');
    }
  }
  expect(leadFormStrings(getTranslations(lang), 'Custom CTA').cta).toBe('Custom CTA');
});

test.each(LOCALES)('%s: intent, viewed and step-2 texts are complete', async (lang) => {
  const { leadFormMore } = await import('./lead-strings');
  const flat = (o: object): string[] => Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : flat(v as object)));
  for (const v of flat(leadFormMore[lang])) expect(v.trim()).not.toBe('');
  expect(leadFormMore[lang].viewed.remove).toContain('{name}');
});

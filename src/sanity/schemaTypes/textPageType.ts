import { defineArrayMember, defineField, defineType } from 'sanity';
import { LANGUAGES } from '../languages';
import { slugify } from './postType';

/**
 * „Strona tekstowa” (D7): privacy policy, cookie policy, terms… One document
 * per language (like the blog), linked to the English version. Published at
 * /{lang}/legal/{slug}/; the footer links every published one, and the
 * `purpose` tells the site which page the enquiry form and the cookie banner
 * point to.
 */
export const TEXT_PAGE_PURPOSES = [
  { value: 'privacy', title: 'Polityka prywatności' },
  { value: 'cookies', title: 'Polityka cookies' },
  { value: 'terms', title: 'Regulamin' },
  { value: 'other', title: 'Inna' },
] as const;

export const textPageType = defineType({
  name: 'textPage',
  title: 'Strona tekstowa',
  type: 'document',
  groups: [
    { name: 'content', title: 'Treść', default: true },
    { name: 'details', title: 'Szczegóły' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Tytuł',
      description: 'Nagłówek strony i tekst linku w stopce.',
      type: 'string',
      group: 'content',
      validation: (Rule) => Rule.required().error('Wpisz tytuł'),
    }),
    defineField({
      name: 'slug',
      title: 'Adres strony',
      description:
        'Końcówka adresu: /pl/legal/adres-strony/. Kliknij „Generate”, aby utworzyć go z tytułu. Nie zmieniaj po publikacji — linki w e-mailach i zgodach przestaną działać.',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 96, slugify: (input: string) => slugify(input) },
      validation: (Rule) => Rule.required().error('Uzupełnij adres strony (przycisk „Generate”)'),
    }),
    defineField({
      name: 'body',
      title: 'Treść',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            { title: 'Akapit', value: 'normal' },
            { title: 'Nagłówek', value: 'h2' },
            { title: 'Podtytuł', value: 'h3' },
          ],
          lists: [
            { title: 'Wypunktowanie', value: 'bullet' },
            { title: 'Numerowanie', value: 'number' },
          ],
          marks: {
            decorators: [
              { title: 'Pogrubienie', value: 'strong' },
              { title: 'Kursywa', value: 'em' },
            ],
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Link',
                fields: [
                  {
                    name: 'href',
                    type: 'url',
                    title: 'Adres',
                    description: 'Pełny adres (https://…), mailto:… albo strona w tym serwisie, np. /pl/legal/…/',
                    validation: (Rule) =>
                      Rule.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] }).error(
                        'Nieprawidłowy adres — zacznij od https://, / albo mailto:',
                      ),
                  },
                ],
              },
            ],
          },
        }),
      ],
      validation: (Rule) => Rule.required().min(1).error('Wpisz treść strony'),
    }),
    defineField({
      name: 'purpose',
      title: 'Rodzaj',
      description:
        'Mówi stronie, dokąd prowadzą linki: „Polityka prywatności” — zgoda w formularzu zapytania, „Polityka cookies” — okienko zgody na cookies. W każdym języku najwyżej jedna strona danego rodzaju (poza „Inna”).',
      type: 'string',
      group: 'details',
      options: { list: [...TEXT_PAGE_PURPOSES], layout: 'radio' },
      initialValue: 'other',
      validation: (Rule) => [
        Rule.required().error('Wybierz rodzaj'),
        Rule.custom(async (purpose, context) => {
          if (!purpose || purpose === 'other') return true;
          const doc = context.document as { _id: string; locale?: string } | undefined;
          if (!doc?.locale) return true;
          const id = doc._id.replace(/^drafts\./, '');
          const clash = await context
            .getClient({ apiVersion: '2026-08-24' })
            .fetch<string | null>(
              '*[_type == "textPage" && locale == $locale && purpose == $purpose && !(_id in [$id, "drafts." + $id])][0].title',
              { locale: doc.locale, purpose, id },
            );
          return clash ? `W tym języku jest już strona tego rodzaju: „${clash}”` : true;
        }),
      ],
    }),
    defineField({
      name: 'locale',
      title: 'Język',
      type: 'string',
      group: 'details',
      options: { list: LANGUAGES, layout: 'radio' },
      validation: (Rule) => Rule.required().error('Wybierz język'),
    }),
    defineField({
      name: 'translationOf',
      title: 'Wersja angielska',
      description: 'Ta sama strona po angielsku — łączy wersje językowe. Puste tylko dla wersji angielskiej.',
      type: 'reference',
      group: 'details',
      to: [{ type: 'textPage' }],
      options: { filter: 'locale == "en"' },
      hidden: ({ parent }) => (parent as { locale?: string } | undefined)?.locale === 'en',
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const locale = (context.parent as { locale?: string } | undefined)?.locale;
          return locale && locale !== 'en' && !value ? 'Wskaż angielską wersję tej strony' : true;
        }),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Ostatnia aktualizacja',
      description: 'Widoczna pod tytułem („Ostatnia aktualizacja: …”). Zmień przy każdej istotnej zmianie treści.',
      type: 'date',
      group: 'details',
      validation: (Rule) => Rule.required().error('Wybierz datę'),
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      description: 'Jak strona wygląda w wynikach Google. Puste pola = tytuł strony i jej pierwsze zdanie.',
      type: 'seo',
      group: 'seo',
    }),
  ],
  preview: {
    select: { title: 'title', locale: 'locale', purpose: 'purpose' },
    prepare({ title, locale, purpose }) {
      const kind = TEXT_PAGE_PURPOSES.find((p) => p.value === purpose)?.title;
      return { title, subtitle: [locale?.toUpperCase(), kind].filter(Boolean).join(' · ') };
    },
  },
});

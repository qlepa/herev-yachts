import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { presentationTool } from 'sanity/presentation';
import { visionTool } from '@sanity/vision';
import { plPLLocale } from '@sanity/locale-pl-pl';
import { schemaTypes } from './src/sanity/schemaTypes';
import { structure } from './src/sanity/structure';
import { resolve } from './src/sanity/presentation';
import { internationalizedArray } from 'sanity-plugin-internationalized-array';
import { LANGUAGES } from './src/sanity/languages';

const SINGLETON_TYPES = new Set(['homePage', 'siteSettings', 'uiStrings', 'notificationRecipients']);

export default defineConfig({
  name: 'default',
  title: 'Herev Yachts',

  projectId: '9djarxf8',
  dataset: 'production',
  basePath: '/admin',

  plugins: [
    structureTool({ title: 'Treść', structure }),
    presentationTool({
      title: 'Podgląd',
      resolve,
      previewUrl: {
        initial: '/en/',
        previewMode: {
          enable: '/api/draft-mode/enable',
          disable: '/api/draft-mode/disable',
        },
      },
    }),
    visionTool(),
    plPLLocale(),
    // Multilingual fields of pages: texts per language, images entered once.
    internationalizedArray({
      languages: LANGUAGES.map(({ value, title }) => ({ id: value, title })),
      defaultLanguages: LANGUAGES.map(({ value }) => value),
      fieldTypes: ['string', 'text', 'seo'],
      languageDisplay: 'titleOnly',
      languageFilter: { documentTypes: ['homePage'] },
    }),
  ],

  schema: {
    types: schemaTypes,
    // A new post is created in the language it is added from, dated today.
    templates: (prev) => [
      ...prev.filter((template) => template.schemaType !== 'post' && template.schemaType !== 'textPage'),
      ...LANGUAGES.map(({ value, title }) => ({
        id: `textPage-${value}`,
        title: `Strona tekstowa — ${title}`,
        schemaType: 'textPage',
        value: () => ({ locale: value, purpose: 'other', updatedAt: new Date().toISOString().slice(0, 10) }),
      })),
      ...LANGUAGES.map(({ value, title }) => ({
        id: `post-${value}`,
        title: `Wpis na blogu — ${title}`,
        schemaType: 'post',
        value: () => ({ locale: value, publishedAt: new Date().toISOString().slice(0, 10) }),
      })),
    ],
  },

  document: {
    actions: (input, context) =>
      SINGLETON_TYPES.has(context.schemaType)
        ? input.filter(({ action }) => !['duplicate', 'delete'].includes(action ?? ''))
        : input,
    newDocumentOptions: (prev, { creationContext }) => {
      if (creationContext.type === 'global') {
        return prev.filter((item) => !SINGLETON_TYPES.has(item.templateId));
      }
      return prev;
    },
  },
});

// Browser tests on a fresh production build with a test GA4 id, so the
// consent banner exists (docs/testing-strategy.md §3 L4).
//
//   pnpm test:e2e [-- playwright args]

import { execSync } from 'node:child_process';

// Placeholder Brevo config renders the newsletter form (/api/newsletter is mocked in the tests).
const env = {
  ...process.env,
  SANITY_PREVIEW: 'false',
  PUBLIC_GA4_ID: 'G-E2ETEST000',
  BREVO_API_KEY: 'e2e-placeholder',
  BREVO_NEWSLETTER_LISTS: 'en:1,pl:2,es:3,it:4',
  BREVO_DOI_TEMPLATES: 'en:1,pl:2,es:3,it:4',
};
execSync('pnpm build', { stdio: 'inherit', env });
execSync(`pnpm exec playwright test ${process.argv.slice(2).join(' ')}`, { stdio: 'inherit', env });

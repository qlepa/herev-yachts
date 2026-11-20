// Browser tests on a fresh production build with a test GA4 id, so the
// consent banner exists (docs/testing-strategy.md §3 L4).
//
//   pnpm test:e2e [-- playwright args]

import { execSync } from 'node:child_process';

const env = { ...process.env, SANITY_PREVIEW: 'false', PUBLIC_GA4_ID: 'G-E2ETEST000' };
execSync('pnpm build', { stdio: 'inherit', env });
execSync(`pnpm exec playwright test ${process.argv.slice(2).join(' ')}`, { stdio: 'inherit', env });

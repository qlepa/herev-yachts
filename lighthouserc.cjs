// Lighthouse CI (docs/testing-strategy.md §3 L5, decisions Q1/Q2): three
// templates, mobile, 3 runs (median), on the built site served with gzip
// like production. Performance below 0.95 warns, below 0.90 fails; byte
// budgets per resource type fail (deterministic — they catch a heavy image
// or an island that grew). Budgets = measured on 2026-12-05 + ~25% headroom.
//
//   pnpm build && pnpm test:lighthouse
const PORT = 4401;
const BASE = `http://localhost:${PORT}`;
const PAGES = ['/en/', '/en/brands/galeon/', '/en/yachts/galeon/galeon-500-fly/'];

/**
 * Transfer-size budgets in bytes, per first-party resource type. Measured
 * 2026-12-05 (max of the three pages): script 2.6 kB (islands are
 * client:visible, nothing hydrates above the fold), stylesheet 11.2 kB,
 * font 146 kB, image 242 kB, document 18.1 kB. No "total" and no "media":
 * the homepage hero video streams from Vimeo (~15.7 MB, third party).
 */
const BUDGET = {
  script: 5_000,
  stylesheet: 14_000,
  font: 180_000,
  image: 300_000,
  document: 24_000,
};

const budgetAssertions = Object.fromEntries(
  Object.entries(BUDGET)
    .filter(([, bytes]) => bytes > 0)
    .map(([type, bytes]) => [`resource-summary:${type}:size`, ['error', { maxNumericValue: bytes }]]),
);

module.exports = {
  ci: {
    collect: {
      startServerCommand: `node scripts/serve-dist.ts ${PORT}`,
      startServerReadyPattern: 'dist/client on',
      url: PAGES.map((p) => BASE + p),
      numberOfRuns: 3,
      settings: { chromeFlags: '--headless=new --no-sandbox' },
    },
    assert: {
      assertMatrix: [
        { matchingUrlPattern: '.*', assertions: { 'categories:performance': ['warn', { minScore: 0.95, aggregationMethod: 'median' }] } },
        {
          matchingUrlPattern: '.*',
          assertions: {
            'categories:performance': ['error', { minScore: 0.9, aggregationMethod: 'median' }],
            'categories:accessibility': ['error', { minScore: 0.95, aggregationMethod: 'median' }],
            ...budgetAssertions,
          },
        },
      ],
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/reports' },
  },
};

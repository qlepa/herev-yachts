import { defineConfig, devices } from '@playwright/test';

/**
 * Browser smoke tests (docs/testing-strategy.md §3 L4) on the built site.
 * `pnpm test:e2e` builds with a test GA4 id first (scripts/e2e.ts); CI runs
 * them on the build it already made. /api/lead is mocked per test and every
 * third-party host is blocked (src/test/e2e/fixtures.ts).
 */
const PORT = 4400;

export default defineConfig({
  testDir: 'src/test/e2e',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Windows dev machines: the installed Edge, no browser download. CI: Playwright's Chromium.
    channel: process.platform === 'win32' ? 'msedge' : undefined,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: process.platform === 'win32' ? 'msedge' : undefined } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: process.platform === 'win32' ? 'msedge' : undefined }, grep: /@mobile/ },
  ],
  webServer: {
    command: `node scripts/serve-dist.ts ${PORT}`,
    url: `http://localhost:${PORT}/en/`,
    reuseExistingServer: !process.env.CI,
  },
});

import { test as base, expect, type Page, type Request } from '@playwright/test';

/**
 * Every test runs on the built site with third-party hosts blocked (Google,
 * Mapbox, Turnstile, Vimeo, Sanity CDN…) — requests to them are recorded, not
 * sent — and with console errors collected. `lead` mocks /api/lead.
 */
interface Fixtures {
  /** Third-party requests the page tried to make (blocked). */
  external: string[];
  /** Console errors and uncaught exceptions of the page. */
  consoleErrors: string[];
  lead: LeadMock;
}

export interface LeadMock {
  /** Next responses, in order; the last one repeats. Default: 200 {ok:true}. */
  respond(...responses: Array<{ status: number; body?: unknown }>): void;
  /** JSON bodies posted to /api/lead. */
  payloads: Array<Record<string, unknown>>;
}

export const test = base.extend<Fixtures>({
  external: [async ({ page }, use) => {
    const external: string[] = [];
    await page.route(
      (url) => url.hostname !== 'localhost',
      (route) => {
        external.push(route.request().url());
        return route.abort('blockedbyclient');
      },
    );
    await use(external);
  }, { auto: true }],
  consoleErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      // Blocked third-party requests log network errors — expected, not page bugs.
      // Blocked third-party requests log network errors (Mapbox: "Failed to fetch https://api.mapbox.com…") — expected.
      if (m.type() === 'error' && !/ERR_BLOCKED_BY_CLIENT|net::ERR_FAILED|Failed to fetch https?:\/\/(?!localhost)/.test(m.text())) errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    await use(errors);
  }, { auto: true }],
  lead: async ({ page }, use) => {
    const payloads: Array<Record<string, unknown>> = [];
    let queue: Array<{ status: number; body?: unknown }> = [{ status: 200, body: { ok: true } }];
    await page.route('**/api/lead', (route) => {
      payloads.push(JSON.parse(route.request().postData() ?? '{}'));
      const next = queue.length > 1 ? queue.shift()! : queue[0];
      return route.fulfill({ status: next.status, contentType: 'application/json', body: JSON.stringify(next.body ?? {}) });
    });
    await use({ respond: (...r) => void (queue = r), payloads });
  },
});

export { expect };

/** Dismisses the cookie banner (reject) when it is shown. */
export async function rejectCookies(page: Page): Promise<void> {
  const reject = page.locator('#consent-banner [data-consent="reject"]');
  if (await reject.isVisible()) await reject.click();
}

export const isGoogle = (url: string | Request) =>
  /googletagmanager\.com|google-analytics\.com|doubleclick\.net/.test(typeof url === 'string' ? url : url.url());

/** Scrolls an island into view and waits until React has hydrated it (`client:visible`). */
export async function hydrated(page: Page, scope: string): Promise<void> {
  await page.locator(scope).first().scrollIntoViewIfNeeded();
  await expect(page.locator(`${scope} astro-island:not([ssr]), astro-island:not([ssr]) ${scope}`).first()).toBeAttached();
}

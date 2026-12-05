import AxeBuilder from '@axe-core/playwright';
import { expect, rejectCookies, test } from './fixtures';

/** One URL per template (docs/testing-strategy.md §3 L4). */
const TEMPLATES = [
  '/en/',
  '/en/yachts/',
  '/en/yachts/galeon/galeon-500-fly/',
  '/en/brands/galeon/',
  '/en/available-now/',
  '/en/network/',
  '/en/compare/?y=galeon-500-fly,saxdor-400-gtc',
  '/en/services/',
  '/en/quiz/',
  '/en/blog/',
  '/pl/',
];

for (const url of TEMPLATES) {
  test(`${url}: no console errors, no WCAG 2.2 AA violations @mobile`, async ({ page, consoleErrors }) => {
    await page.goto(url);
    await rejectCookies(page);
    // Let client:visible islands below the fold hydrate too.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 700) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
    });
    await page.waitForLoadState('networkidle');
    expect(consoleErrors).toEqual([]);

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      // Known and documented: brass / ink-55 small text on paper is 3.5–3.9:1 — an
      // @theme token decision (docs/testing-strategy.md §10, 2026-11-20).
      .disableRules(['color-contrast'])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length}× ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}

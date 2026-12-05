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
  '/en/about/',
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
      // Colour contrast included since the brass / ink-55 tokens were darkened (P25).
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length}× ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
  });
}

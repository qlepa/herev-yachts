import { expect, hydrated, rejectCookies, test } from './fixtures';

test('yacht filter: URL → filters on load, filters → URL on click', async ({ page }) => {
  await page.goto('/en/yachts/?brand=saxdor');
  await rejectCookies(page);
  await hydrated(page, 'main');
  const cards = page.locator('main article');
  await expect(cards.first()).toBeVisible();
  for (const label of await cards.locator('a > span').allInnerTexts()) expect(label.toUpperCase()).toContain('SAXDOR');

  await page.getByRole('checkbox', { name: /^parker/i }).first().check();
  await expect(page).toHaveURL(/brand=saxdor&brand=parker/);
});

test('compare: pick two yachts on the fleet page, open the comparison, remove one', async ({ page }) => {
  await page.goto('/en/yachts/');
  await rejectCookies(page);
  await hydrated(page, 'main');
  const boxes = page.locator('main article').getByRole('checkbox');
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await page.getByRole('link', { name: /Compare \(2\)/ }).click();
  await expect(page).toHaveURL(/\/en\/compare\/\?y=[^,]+,[^,]+$/);

  await hydrated(page, 'main');
  const remove = page.getByRole('button', { name: /^Remove/ });
  await expect(remove).toHaveCount(2);
  await remove.first().click();
  await expect(remove).toHaveCount(1);
  await expect(page).toHaveURL(/\?y=[^,]+$/);
});

test('language switcher keeps the page', async ({ page }) => {
  await page.goto('/en/yachts/galeon/galeon-500-fly/');
  await rejectCookies(page);
  await page.locator('header').getByRole('link', { name: 'PL', exact: true }).click();
  await expect(page).toHaveURL('/pl/yachts/galeon/galeon-500-fly/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
});

test('unknown address → the 404 page with a way home', async ({ page }) => {
  const res = await page.goto('/en/no-such-yacht/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('main a[href="/en/"]')).toBeVisible();
});

test('mobile menu opens, lists the sections and closes @mobile', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/en/');
  await rejectCookies(page);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Yachts' })).toBeVisible();
  await page.getByRole('button', { name: 'Close navigation' }).click();
  await expect(nav).toBeHidden();
});

test('hero video loads on wide screens only — phones keep the image (P27) @mobile', async ({ page }) => {
  await page.goto('/en/');
  const video = page.locator('main video, section video').first();
  test.skip((await video.count()) === 0, 'no hero video configured');
  const wide = await page.evaluate(() => window.innerWidth >= 768 && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (wide) await expect.poll(() => video.getAttribute('src')).toBeTruthy();
  else expect(await video.getAttribute('src')).toBeNull();
});

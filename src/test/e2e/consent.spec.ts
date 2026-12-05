import { expect, isGoogle, test } from './fixtures';

// Consent Mode v2, basic implementation (src/lib/consent.ts, docs/demo-decisions.md P1–P5).
test.describe('cookie consent', () => {
  test('nothing reaches Google before a choice; accept loads GA4 now and on the next page', async ({ page, external, context }) => {
    await page.goto('/en/');
    const banner = page.locator('#consent-banner');
    await expect(banner).toBeVisible();
    await expect(banner.getByRole('heading')).toHaveText('Your privacy');
    expect(external.filter(isGoogle)).toEqual([]);

    await banner.getByRole('button', { name: 'Accept all' }).click();
    await expect(banner).toBeHidden();
    await expect.poll(() => external.filter(isGoogle)).toContainEqual(expect.stringContaining('gtag/js?id=G-E2ETEST000'));

    const before = external.length;
    await page.goto('/en/yachts/');
    await expect(page.locator('#consent-banner')).toBeHidden();
    await expect.poll(() => external.slice(before).filter(isGoogle).length).toBeGreaterThan(0);
    expect((await context.cookies()).filter((c) => c.name.startsWith('_ga'))).toEqual([]); // gtag.js itself is blocked
  });

  test('reject: no Google, banner stays closed; "Cookie settings" reopens it and withdrawing reloads without GA', async ({ page, external }) => {
    await page.goto('/pl/');
    const banner = page.locator('#consent-banner');
    await expect(banner.getByRole('heading')).toHaveText('Twoja prywatność');
    await banner.getByRole('button', { name: 'Akceptuję wszystkie' }).click();
    await expect.poll(() => external.filter(isGoogle).length).toBeGreaterThan(0);

    await page.getByRole('button', { name: 'Ustawienia cookies' }).click();
    await expect(banner).toBeVisible();
    const before = external.length;
    await Promise.all([page.waitForEvent('load'), banner.getByRole('button', { name: 'Odrzucam wszystkie' }).click()]);
    await expect(banner).toBeHidden();
    await page.waitForTimeout(500);
    expect(external.slice(before).filter(isGoogle)).toEqual([]);
  });

  test('categories are separate (P19): only "remember viewed yachts" ticked → no Google, list allowed', async ({ page, external }) => {
    await page.goto('/en/');
    const banner = page.locator('#consent-banner');
    await expect(banner.getByRole('checkbox')).toHaveCount(2);
    for (const box of await banner.getByRole('checkbox').all()) await expect(box).not.toBeChecked();
    await banner.getByRole('checkbox', { name: /Remember the yachts I view/ }).check();
    await banner.getByRole('button', { name: 'Save my choice' }).click();
    await expect(banner).toBeHidden();
    await page.waitForTimeout(500);
    expect(external.filter(isGoogle)).toEqual([]);
    const stored = JSON.parse((await page.evaluate(() => localStorage.getItem('herev-consent'))) ?? '{}');
    expect(stored).toMatchObject({ analytics: false, viewed: true });
  });
});

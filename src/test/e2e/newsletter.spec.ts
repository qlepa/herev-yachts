import { expect, hydrated, rejectCookies, test } from './fixtures';

// Newsletter (A9): footer sign-up and the invitation on available-now pages, /api/newsletter mocked.
test('footer sign-up posts e-mail, language, source and consent text; asks to confirm by e-mail', async ({ page }) => {
  const posted: Array<Record<string, unknown>> = [];
  await page.route('**/api/newsletter', (route) => {
    posted.push(JSON.parse(route.request().postData() ?? '{}'));
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto('/pl/');
  await rejectCookies(page);
  await hydrated(page, 'footer');
  const form = page.getByRole('form', { name: 'Newsletter Herev' });

  await form.getByRole('button', { name: 'Zapisz się' }).click();
  await expect(form.getByRole('alert').first()).toBeVisible();
  expect(posted).toEqual([]);

  await form.getByPlaceholder('Twój adres e-mail').fill('jan@example.com');
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Zapisz się' }).click();
  await expect(page.getByText('Jeszcze krok — potwierdź zapis')).toBeVisible();
  expect(posted[0]).toMatchObject({ email: 'jan@example.com', lang: 'pl', source: 'footer', consent: true });
  expect(String(posted[0]!.consentText)).toContain('newslettera');
});

test('available-now pages invite to the same newsletter (source "stock")', async ({ page }) => {
  const posted: Array<Record<string, unknown>> = [];
  await page.route('**/api/newsletter', (route) => {
    posted.push(JSON.parse(route.request().postData() ?? '{}'));
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto('/en/available-now/');
  await rejectCookies(page);
  await expect(page.getByRole('heading', { name: 'New yachts available now, first.' })).toBeVisible();
  await hydrated(page, 'form[aria-label="The Herev letter"]');
  const form = page.locator('main').getByRole('form', { name: 'The Herev letter' });
  await form.getByPlaceholder('Your e-mail address').fill('ann@example.com');
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Subscribe' }).click();
  await expect(page.locator('main').getByRole('status')).toBeVisible();
  expect(posted[0]).toMatchObject({ source: 'stock', lang: 'en' });
});

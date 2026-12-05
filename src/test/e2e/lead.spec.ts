import { expect, hydrated, rejectCookies, test } from './fixtures';

// Enquiry forms on the mocked /api/lead (docs/kontrakt-api-lead.md).
test.describe('enquiry form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/?utm_source=newsletter&utm_medium=email');
    await rejectCookies(page);
    await hydrated(page, '#lead');
  });

  test('client-side validation blocks an empty form', async ({ page, lead }) => {
    const form = page.locator('#lead form');
    await form.getByRole('button', { name: /Send enquiry/ }).click();
    await expect(form.getByRole('alert').first()).toBeVisible();
    expect(lead.payloads).toEqual([]);
  });

  test('a valid enquiry posts the context, consent text and UTM, then thanks the visitor', async ({ page, lead }) => {
    const form = page.locator('#lead form');
    await form.locator('[name=name]').fill('Ann Smith');
    await form.locator('[name=contact]').fill('ann@example.com');
    await form.locator('[name=model]').fill('Galeon 500 Fly');
    await form.locator('[name=privacy]').check();
    await form.getByRole('button', { name: /Send enquiry/ }).click();

    await expect(page.locator('#lead [role=status]')).toBeVisible();
    expect(lead.payloads).toHaveLength(1);
    expect(lead.payloads[0]).toMatchObject({
      lang: 'en',
      source: 'home',
      name: 'Ann Smith',
      email: 'ann@example.com',
      model: 'Galeon 500 Fly',
      consent: true,
      utm: { source: 'newsletter', medium: 'email' },
    });
    expect(String(lead.payloads[0].consentText)).toMatch(/privacy policy/);
  });

  test('a delivery failure (502) shows the error and the fallback e-mail', async ({ page, lead }) => {
    lead.respond({ status: 502, body: { ok: false, error: 'delivery' } });
    const form = page.locator('#lead form');
    await form.locator('[name=name]').fill('Ann Smith');
    await form.locator('[name=contact]').fill('ann@example.com');
    await form.locator('[name=privacy]').check();
    await form.getByRole('button', { name: /Send enquiry/ }).click();
    await expect(form.getByRole('alert')).toBeVisible();
    await expect(form.locator('a[href^="mailto:"]')).toBeVisible();
  });

  test('a server-side field rejection marks that field, not a generic error (B7)', async ({ page, lead }) => {
    lead.respond({ status: 400, body: { ok: false, error: 'validation', fields: ['email'] } });
    const form = page.locator('#lead form');
    await form.locator('[name=name]').fill('Ann Smith');
    await form.locator('[name=contact]').fill('ann@example.com');
    await form.locator('[name=privacy]').check();
    await form.getByRole('button', { name: /Send enquiry/ }).click();
    await expect(form.locator('[name=contact]')).toHaveAttribute('aria-invalid', 'true');
    await expect(form.locator('a[href^="mailto:"]')).toHaveCount(0);
  });
});

test('buyer’s guide request is a lead with source "guide"', async ({ page, lead }) => {
  await page.goto('/pl/');
  await rejectCookies(page);
  await hydrated(page, '#guide');
  const form = page.locator('#guide form');
  await form.locator('[name=name]').fill('Jan Kowalski');
  await form.locator('[name=email]').fill('jan@example.com');
  await form.locator('[name=privacy]').check();
  await form.getByRole('button').click();
  await expect(page.locator('#guide [role=status]')).toContainText('Sprawdź skrzynkę.');
  expect(lead.payloads[0]).toMatchObject({ source: 'guide', lang: 'pl', name: 'Jan Kowalski', email: 'jan@example.com' });
  // A3: nothing goes to a dealer for the guide, so its consent must not ask for that.
  expect(String(lead.payloads[0].consentText)).toContain('poradnik');
  expect(String(lead.payloads[0].consentText)).not.toMatch(/dealer/i);
});

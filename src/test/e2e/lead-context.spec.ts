import { expect, hydrated, rejectCookies, test } from './fixtures';

// P17: intent from the link that led to the form, step 2 after the lead,
// viewed yachts only with the "remember viewed yachts" consent.
const YACHT = '/en/yachts/galeon/galeon-500-fly/';

async function fillYachtForm(form: import('@playwright/test').Locator) {
  await form.locator('[name=name]').fill('Ann Smith');
  await form.locator('[name=email]').fill('ann@example.com');
  await form.locator('[name=privacy]').check();
}

test('the hero "viewing" link presets the intent; the lead carries it', async ({ page, lead }) => {
  await page.goto(YACHT);
  await rejectCookies(page);
  await page.locator('a[href="#lead-viewing"]').first().click();
  await expect(page).toHaveURL(/#lead-viewing$/);
  await hydrated(page, '#lead');
  const form = page.locator('#lead form');
  await expect(form.getByRole('radio', { name: 'A viewing or sea trial' })).toBeChecked();
  await fillYachtForm(form);
  await form.getByRole('button', { name: /Send/ }).click();
  await expect(page.locator('#lead [role=status]')).toBeVisible();
  expect(lead.payloads[0]).toMatchObject({ source: 'yacht', intent: 'viewing', financing: false });
});

test('step 2: optional answers go to /api/lead-details with the token from the lead', async ({ page, lead }) => {
  lead.respond({ status: 200, body: { ok: true, detailsToken: 'tok-123-abcdef' } });
  const details: Array<Record<string, unknown>> = [];
  await page.route('**/api/lead-details', (route) => {
    details.push(JSON.parse(route.request().postData() ?? '{}'));
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  await page.goto(`${YACHT}#lead-financing`);
  await rejectCookies(page);
  await hydrated(page, '#lead');
  const form = page.locator('#lead form');
  await expect(form.getByRole('radio', { name: 'Financing options' })).toBeChecked();
  await fillYachtForm(form);
  await form.getByRole('button', { name: /Send/ }).click();

  // Step 2 shows once /api/lead answered — only then is the payload recorded.
  const step2 = page.getByRole('form', { name: 'Help your advisor prepare' });
  await expect(step2).toBeVisible();
  expect(lead.payloads[0]).toMatchObject({ intent: 'financing', financing: true });
  await step2.getByLabel('When are you planning to buy?').selectOption('3to12m');
  await step2.getByLabel('Budget').selectOption('1to3m');
  await step2.getByRole('radio', { name: 'Yes' }).check();
  await step2.getByPlaceholder('Make and model (optional)').fill('Bayliner 285');
  await step2.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText('your advisor will have this before the call')).toBeVisible();
  expect(details[0]).toMatchObject({ token: 'tok-123-abcdef', timeline: '3to12m', budget: '1to3m', tradeIn: true, tradeInBoat: 'Bayliner 285' });
});

test('with consent, the yachts viewed before appear in the form and can be removed', async ({ page, lead }) => {
  await page.goto('/en/yachts/saxdor/saxdor-400-gtc/');
  await page.locator('#consent-banner [data-consent="accept"]').click();
  await page.goto('/en/yachts/galeon/galeon-420-fly/');
  await page.goto(YACHT);
  await hydrated(page, '#lead');
  const form = page.locator('#lead form');
  await expect(form.getByText('Yachts you viewed')).toBeVisible();
  await form.getByRole('button', { name: /^Remove .*400 GTC/i }).click();
  await fillYachtForm(form);
  await form.getByRole('button', { name: /Send/ }).click();
  await expect(page.locator('#lead [role=status]')).toBeVisible();
  const viewed = lead.payloads[0].viewed as string[];
  expect(viewed).toHaveLength(1);
  expect(viewed[0]).toMatch(/420/);
});

test('without consent nothing is remembered', async ({ page, lead }) => {
  await page.goto('/en/yachts/saxdor/saxdor-400-gtc/');
  await rejectCookies(page);
  await page.goto(YACHT);
  await hydrated(page, '#lead');
  const form = page.locator('#lead form');
  await expect(form.getByText('Yachts you viewed')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('herev-viewed'))).toBeNull();
  await fillYachtForm(form);
  await form.getByRole('button', { name: /Send/ }).click();
  await expect(page.locator('#lead [role=status]')).toBeVisible();
  expect(lead.payloads[0].viewed).toBeUndefined();
});

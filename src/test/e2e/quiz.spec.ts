import { expect, hydrated, rejectCookies, test } from './fixtures';

// Boat finder (A7): five answers → three yachts → an enquiry carrying the answers.
test('answers lead to a shortlist of three, a comparison link and an enquiry with the answers', async ({ page, lead }) => {
  await page.goto('/en/quiz/');
  await rejectCookies(page);
  await hydrated(page, 'main');

  const answers = ['Weekends with nights aboard', '5–8', 'Along the coast', '12–16 m', 'Space and comfort aboard'];
  for (const [i, answer] of answers.entries()) {
    await expect(page.getByText(`Question ${i + 1} of 5`)).toBeVisible();
    await page.getByRole('button', { name: answer, exact: true }).click();
  }

  await expect(page.getByRole('heading', { name: 'Three yachts worth a closer look.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View yacht →' })).toHaveCount(3);
  const compare = await page.getByRole('link', { name: 'Compare these three →' }).getAttribute('href');
  expect(new URL(compare!, 'https://x').searchParams.get('y')!.split(',')).toHaveLength(3);

  const form = page.locator('form[aria-label="Enquiry form"]');
  await form.locator('[name=name]').fill('Ann Smith');
  await form.locator('[name=email]').fill('ann@example.com');
  await form.locator('[name=privacy]').check();
  await form.getByRole('button', { name: /Send my shortlist/ }).click();
  await expect(page.getByRole('status')).toBeVisible();
  expect(lead.payloads[0]).toMatchObject({
    source: 'quiz',
    quiz: 'use: weekend · people: family · waters: coast · size: large · style: comfort',
  });
  expect(String(lead.payloads[0].model).split(' · ')).toHaveLength(3);
});

test('back returns to the previous question with the answer kept', async ({ page }) => {
  await page.goto('/pl/quiz/');
  await rejectCookies(page);
  await hydrated(page, 'main');
  await page.getByRole('button', { name: 'Jednodniowe wypady i kąpiele' }).click();
  await expect(page.getByText('Pytanie 2 z 5')).toBeVisible();
  await page.getByRole('button', { name: '← Wstecz' }).click();
  await expect(page.getByRole('button', { name: 'Jednodniowe wypady i kąpiele' })).toHaveAttribute('aria-pressed', 'true');
});

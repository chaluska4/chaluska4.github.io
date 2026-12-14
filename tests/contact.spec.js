const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1:4173') || url.startsWith('http://localhost:4173')) {
      await route.continue();
      return;
    }
    await route.abort('blockedbyclient');
  });
  await page.goto('/#contact');
});

test('validates fields and keeps the draft', async ({ page, context }) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  const email = page.locator('#contact-email');
  await expect(page.locator('.form-input.error')).toHaveCount(0);
  await expect(page.locator('#email-error')).toHaveText('');
  await email.focus();
  await email.blur();
  await expect(page.locator('#email-error')).toHaveText('');
  expect(pageErrors).toEqual([]);

  await page.locator('#contact-name').fill('   ');
  await page.locator('#contact-name').blur();
  await expect(page.locator('#name-error')).toHaveText(/required/i);

  await email.fill('not-an-email');
  await email.blur();
  await expect(page.locator('#email-error')).toHaveText(/email/i);
  await email.fill('ada@example.com');
  await email.blur();
  await expect(page.locator('#email-error')).toHaveText('');

  await page.locator('#contact-name').fill('Ada Lovelace');
  await page.locator('#contact-subject').fill('Analyst role');
  await page.locator('#contact-message').fill('Variance note: 予算 10% — keep this draft.');
  await page.getByRole('button', { name: 'Open email app' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#contact-status')).toContainText('did not deliver');
  await expect(page.locator('#contact-message')).toHaveValue('Variance note: 予算 10% — keep this draft.');
  const mailto = await page.evaluate(() => window.__lastMailto);
  expect(mailto.startsWith('mailto:chaluska@muhlenberg.edu?')).toBe(true);
  expect(decodeURIComponent(mailto)).toContain('予算');

  await page.locator('#contact-form button[type="submit"]').click();
  await expect(page.locator('#contact-name')).toHaveValue('Ada Lovelace');

  const posts = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') posts.push(request.url());
  });
  expect(posts).toEqual([]);
});

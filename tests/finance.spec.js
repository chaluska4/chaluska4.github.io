const { test, expect } = require('@playwright/test');

const cents = (value) => Math.round(value * 100);

test('close bridge reconciles to zero cents', async ({ page }) => {
  await page.goto('/projects/close-acceleration/');
  await expect(page.locator('#bridge-check')).toContainText('$0.00');
  const start = 167380.43;
  const moves = [-83268.43, 27549.12, -2611.52, -4499.39, 397.16, 3435.66, 476.14];
  const end = 108859.17;
  const residual = cents(start + moves.reduce((sum, value) => sum + value, 0) - end);
  expect(residual).toBe(0);
  expect(cents(end - start)).toBe(cents(-58521.26));
  expect(cents(end - 93877.69)).toBe(cents(14981.48));

  const toggle = page.locator('.bridge-toggle');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#forecast-panel')).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.goto('/#projects');
  await expect(page.locator('#projects')).toBeVisible();
});

test('vaccine comparisons use separate periods', async ({ page }) => {
  await page.goto('/projects/vaccine-dashboard/');
  const moderna = (1.9 / 19.3 - 1) * 100;
  const peers = (160.9 / 124.4 - 1) * 100;
  expect(moderna).toBeCloseTo(-90.155, 2);
  expect(peers).toBeCloseTo(29.341, 2);
  await expect(page.getByRole('heading', { name: 'Vaccine Industry Financial Dashboard' })).toBeVisible();
  await expect(page.locator('table')).toContainText('2022 to 2025');
  await expect(page.locator('table')).toContainText('2019 to 2025');
});

const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

const evidenceDir = path.join(process.cwd(), '.local', 'refresh');

async function blockRemote(page) {
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    const local = url.startsWith('http://127.0.0.1:4173') || url.startsWith('http://localhost:4173');
    if (!local) {
      await route.abort('blockedbyclient');
      return;
    }
    await route.continue();
  });
}

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
});

test('resume, filters, and native project anchor', async ({ page }) => {
  const pageErrors = [];
  const failedLocal = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('requestfailed', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:4173')) return;
    const heroVideo = request.url().endsWith('/assets/NYC-Hero.mp4')
      && request.failure()?.errorText === 'net::ERR_ABORTED';
    if (!heroVideo) failedLocal.push(request.url());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('a[download="Colin_Haluska_Resume.pdf"]')).toHaveCount(2);
  await page.locator('a.nav-link[href="#projects"]').click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.getByRole('heading', { name: 'Colin Haluska', exact: true })).toBeVisible();

  const counts = {};
  for (const [label, filter] of [
    ['All', 'all'],
    ['FP&A & Reporting', 'fpa'],
    ['Fintech & Automation', 'fintech'],
  ]) {
    await page.locator(`[data-project-filter="${filter}"]`).click();
    counts[label] = (await page.locator('#project-grid .work-card:not([hidden]) h3').allTextContents()).map((title) => title.trim());
  }
  expect(counts.All).toEqual([
    'Close Acceleration Pack V2',
    'Vaccine Industry Financial Dashboard',
    'Colin Haluska Investments',
    'SFG Application Checker',
  ]);
  expect(counts['FP&A & Reporting']).toEqual([
    'Close Acceleration Pack V2',
    'Vaccine Industry Financial Dashboard',
  ]);
  expect(counts['Fintech & Automation']).toEqual([
    'Close Acceleration Pack V2',
    'Colin Haluska Investments',
    'SFG Application Checker',
  ]);
  await expect(page.locator('[data-project-filter="web"]')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
  expect(failedLocal).toEqual([]);
});

test('services carousels and contact links', async ({ page }) => {
  await page.goto('/services/');
  await expect(page.locator('.services-carousel-card')).toHaveCount(3);
  const before = await page.locator('.services-carousel-counter').innerText();
  await page.getByRole('button', { name: 'Show next project' }).click();
  await expect(page.locator('.services-carousel-counter')).not.toHaveText(before);
  for (const hash of ['#featured-work', '#pricing', '#what-i-can-do', '#get-started']) {
    await page.goto(`/services/${hash}`);
    await expect(page.locator(hash)).toBeVisible();
  }
  await expect(page.locator('a[href="../#contact"]')).toHaveCount(3);
});

test('captures desktop and phone views', async ({ page }) => {
  fs.mkdirSync(evidenceDir, { recursive: true });
  const shots = [
    ['desktop-home.png', { width: 1440, height: 900 }, '/'],
    ['desktop-projects.png', { width: 1440, height: 900 }, '/#projects'],
    ['desktop-contact.png', { width: 1440, height: 900 }, '/#contact'],
    ['phone-home.png', { width: 390, height: 844 }, '/'],
    ['phone-projects.png', { width: 390, height: 844 }, '/#projects'],
    ['phone-contact.png', { width: 390, height: 844 }, '/#contact'],
  ];
  for (const [file, viewport, url] of shots) {
    await page.setViewportSize(viewport);
    await page.goto(url, { waitUntil: 'load' });
    const hash = url.includes('#') ? url.split('#')[1] : '';
    if (hash) {
      await page.waitForFunction((id) => {
        const top = document.getElementById(id).getBoundingClientRect().top;
        return top < 160;
      }, hash);
    }
    await page.screenshot({ path: path.join(evidenceDir, file), animations: 'disabled', timeout: 15000 });
  }
});

test('no-js, reduced motion, and lighter images', async ({ browser }) => {
  const motion = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  const motionPage = await motion.newPage();
  await blockRemote(motionPage);
  const images = [];
  motionPage.on('response', async (response) => {
    const type = response.headers()['content-type'] || '';
    if (response.url().includes('127.0.0.1:4173') && type.startsWith('image/')) {
      const body = await response.body().catch(() => Buffer.alloc(0));
      images.push({ url: response.url().replace('http://127.0.0.1:4173/', ''), bytes: body.length });
    }
  });
  await motionPage.goto('/');
  await motionPage.locator('#contact').scrollIntoViewIfNeeded();
  const reduced = await motionPage.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  await motion.close();

  const plain = await browser.newContext({ javaScriptEnabled: false });
  const plainPage = await plain.newPage();
  await plainPage.goto('http://127.0.0.1:4173/');
  expect(await plainPage.locator('.work-card').count()).toBe(4);
  expect(await plainPage.locator('a[href="mailto:chaluska@muhlenberg.edu"]').count()).toBeGreaterThan(0);
  expect(await plainPage.locator('a[href*="body="]').count()).toBe(0);
  await plain.close();

  expect(reduced).toBe(true);
  expect(images.some((image) => image.url.includes('temple-data-bg.png'))).toBe(false);
  const total = images.reduce((sum, image) => sum + image.bytes, 0);
  fs.mkdirSync(evidenceDir, { recursive: true });
  fs.writeFileSync(path.join(evidenceDir, 'images.json'), JSON.stringify({ images, total }, null, 2));
  expect(total).toBeLessThan(1000000);
});

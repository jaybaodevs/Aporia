import { expect, test } from '@playwright/test';

test('a fresh public visit shows the accessible launch screen for at least 800 ms', async ({ page }) => {
  await page.goto('/');

  const launch = page.locator('#site-launch-screen');
  await expect(launch).toBeVisible();
  const status = page.getByRole('status');
  await expect(status).toBeVisible();
  await expect(status).toHaveText('Opening the library.');
  await expect(launch).toBeHidden({ timeout: 4000 });

  const elapsed = await page.evaluate(() => performance.now() - Number(document.documentElement.dataset.launchStartedAt));
  expect(elapsed).toBeGreaterThanOrEqual(760);
  await expect(page.getByRole('heading', { name: /A place to read/ })).toBeVisible();
  await expect(page.locator('.site-launch-screen__progress span')).toHaveCSS('animation-name', 'none');
});

test('a fresh deep link launches once, then same-tab navigation and reload skip it', async ({ page }) => {
  await page.goto('/ideas/eudaimonia/');
  const launch = page.locator('#site-launch-screen');
  await expect(launch).toBeVisible();
  await expect(launch).toBeHidden({ timeout: 4000 });

  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Philosophers' }).click();
  await expect(page).toHaveURL(/\/philosophers\/$/);
  await expect(launch).toBeHidden();

  await page.reload();
  await expect(launch).toBeHidden();
});

test('the private admin route never shows the public launch screen', async ({ page }) => {
  await page.goto('/admin/');

  await expect(page.locator('#site-launch-screen')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Your editorial workspace.' })).toBeVisible();
});

test('storage errors and disabled JavaScript leave public page content readable', async ({ browser, page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError'); },
    });
  });
  await page.goto('/');
  await expect(page.locator('#site-launch-screen')).toBeHidden();
  await expect(page.getByRole('heading', { name: /A place to read/ })).toBeVisible();

  const noJsContext = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJsContext.newPage();
  await noJsPage.goto('/');
  await expect(noJsPage.getByRole('heading', { name: /A place to read/ })).toBeVisible();
  await expect(noJsPage.locator('#site-launch-screen')).toBeHidden();
  await noJsContext.close();
});

test('a blocked application bundle fails open and restores the static page', async ({ page }) => {
  await page.route('**/assets/library.js', (route) => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const launch = page.locator('#site-launch-screen');
  await expect(launch).toBeVisible();
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-launch-active'), null, { timeout: 2700 });
  const elapsed = await page.evaluate(() => performance.now() - Number(document.documentElement.dataset.launchStartedAt));
  expect(elapsed).toBeLessThan(2500);
  await expect(launch).toBeHidden({ timeout: 500 });
  await expect(page.getByRole('heading', { name: /A place to read/ })).toBeVisible();
  await expect(page.locator('#app')).not.toHaveAttribute('inert', '');
});

test('a stalled first visible image cannot keep the launch screen past its fail-open cap', async ({ page }) => {
  let imageRequestWasStalled = false;
  await page.route('**/images/wanderer-above-fog.jpg', async (route) => {
    imageRequestWasStalled = true;
    await new Promise((resolve) => setTimeout(resolve, 3500));
    await route.fulfill({ status: 404, body: '' }).catch(() => {});
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const launch = page.locator('#site-launch-screen');
  await expect(launch).toBeVisible();
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-launch-active'), null, { timeout: 2800 });
  const elapsed = await page.evaluate(() => performance.now() - Number(document.documentElement.dataset.launchStartedAt));
  expect(imageRequestWasStalled).toBe(true);
  expect(elapsed).toBeGreaterThanOrEqual(2200);
  expect(elapsed).toBeLessThan(2500);
  await expect(launch).toBeHidden({ timeout: 500 });
});

test('a failed first visible image releases the launch screen after the short minimum', async ({ page }) => {
  await page.route('**/images/wanderer-above-fog.jpg', (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const launch = page.locator('#site-launch-screen');
  await expect(launch).toBeVisible();
  await expect(launch).toBeHidden({ timeout: 2000 });
});

test('the below-the-fold lazy portrait does not gate the launch screen', async ({ page }) => {
  await page.route('**/images/**', async (route) => {
    if (route.request().url().includes('wanderer-above-fog.jpg')) {
      await route.continue();
      return;
    }
    await new Promise(() => {});
  });
  await page.goto('/', { waitUntil: 'commit' });

  await expect(page.locator('#site-launch-screen')).toBeVisible();
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 1800 });
  await expect(page.locator('.quote-spotlight__portrait img')).toHaveAttribute('loading', 'lazy');
});

test('reduced motion skips the launch hold when ready and leaves normal keyboard navigation available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/images/wanderer-above-fog.jpg', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    await route.fulfill({ status: 404, body: '' });
  });
  await page.goto('/', { waitUntil: 'commit' });

  const launch = page.locator('#site-launch-screen');
  await expect(launch).toBeVisible();
  await expect(launch).toBeHidden({ timeout: 2500 });
  const elapsed = await page.evaluate(() => performance.now() - Number(document.documentElement.dataset.launchStartedAt));
  expect(elapsed).toBeLessThan(800);

  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
});

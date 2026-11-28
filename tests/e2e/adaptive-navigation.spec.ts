import { expect, test } from '@playwright/test';

test('homepage keeps compact navigation visible while scrolling down', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 800); });
  const bar = page.locator('.compact-header');
  await expect(bar).toHaveAttribute('data-visible', 'true');
  await page.evaluate(() => window.scrollBy(0, 400));
  await expect(bar).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(bar).toHaveAttribute('data-visible', 'false');
});

test('directory keeps compact navigation visible and opens search', async ({ page }) => {
  await page.goto('/philosophers/');
  await page.evaluate(() => window.scrollTo(0, 800));
  const bar = page.locator('.compact-header');
  await expect(bar).toHaveAttribute('data-visible', 'true');
  await page.evaluate(() => window.scrollBy(0, 300));
  await expect(bar).toHaveAttribute('data-visible', 'true');
  await bar.getByRole('button', { name: /open search/i }).click();
  await expect(page.getByRole('dialog', { name: 'What are you seeking?' })).toBeVisible();
});

test('reading navigation hides on downward scroll and returns on upward scroll', async ({ page }) => {
  await page.goto('/ideas/nihilism/');
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  await page.evaluate(() => window.scrollTo(0, 500));
  const bar = page.locator('.compact-header');
  await expect(bar).toHaveAttribute('data-visible', 'true');
  await page.evaluate(() => window.scrollBy(0, 180));
  await expect(bar).toHaveAttribute('data-visible', 'false');
  await page.evaluate(() => window.scrollBy(0, -100));
  await expect(bar).toHaveAttribute('data-visible', 'true');
  await expect(bar.getByRole('link', { name: 'Ideas', exact: true })).toHaveAttribute('aria-current', 'page');
});

test('mobile menu offers navigation and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/library/');
  await page.evaluate(() => window.scrollTo(0, 800));
  const bar = page.locator('.compact-header');
  await expect(bar).toHaveAttribute('data-visible', 'true');
  await bar.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(bar.getByRole('link', { name: 'About', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(bar.getByRole('button', { name: 'Open navigation menu' })).toBeFocused();
});

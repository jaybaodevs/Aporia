import { expect, test } from '@playwright/test';

test('reveals an offscreen section once and leaves it visible after scrolling back', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 3000 });

  const section = page.locator('.question-section');
  await expect(section).toHaveAttribute('data-scroll-reveal-state', 'pending');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-scroll-reveal-state', 'revealed');
  await expect(section).toHaveCSS('opacity', '1');
  await page.evaluate(() => window.scrollTo(0, 0));
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute('data-scroll-reveal-state', 'revealed');
  await expect(section).toHaveCSS('transform', 'none');
});

test('keeps the hero visible on load and reveals the shared footer as it enters view', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 3000 });
  await expect(page.locator('.hero__artwork')).toHaveAttribute('data-scroll-reveal-state', 'revealed');
  await expect(page.locator('.hero__copy')).toHaveAttribute('data-scroll-reveal-state', 'revealed');

  const footer = page.locator('.site-footer__bottom');
  await expect(footer).toHaveAttribute('data-scroll-reveal-state', 'pending');
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).toHaveAttribute('data-scroll-reveal-state', 'revealed');
});

test('reveals the destination immediately for a direct hash link', async ({ page }) => {
  await page.goto('/#question-title');
  const section = page.locator('.question-section');

  await expect(section).toHaveAttribute('data-scroll-reveal-state', 'revealed');
  await expect(page.locator('#question-title')).toBeInViewport();
});

test('reveals deep Library anchors and preserves the destination after browser Back', async ({ page }) => {
  await page.goto('/library/works/nicomachean-ethics/#work-sources');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 3000 });

  const sources = page.locator('#work-sources');
  await expect(sources).toHaveAttribute('data-scroll-reveal-state', 'revealed');
  await expect(sources).toBeInViewport();
  const sourceScrollY = await page.evaluate(() => window.scrollY);

  await page.goto('/philosophers/');
  await expect(page).toHaveURL(/\/philosophers\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/library\/works\/nicomachean-ethics\/#work-sources$/);
  await expect(sources).toHaveAttribute('data-scroll-reveal-state', 'revealed');
  const restoredScrollY = await page.evaluate(() => window.scrollY);
  expect(Math.abs(restoredScrollY - sourceScrollY)).toBeLessThan(120);
  await expect(sources).toBeInViewport();
});

test('reveals pending content immediately when it receives keyboard focus', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('.question-section');
  const link = section.getByRole('link').first();
  await expect(section).toHaveAttribute('data-scroll-reveal-state', 'pending');

  await link.evaluate((element: HTMLAnchorElement) => element.focus({ preventScroll: true }));

  await expect(link).toBeFocused();
  await expect(section).toHaveAttribute('data-scroll-reveal-state', 'revealed');
});

test('keeps all sections visible for reduced motion and without JavaScript or IntersectionObserver', async ({ browser }) => {
  const reducedContext = await browser.newContext({ reducedMotion: 'reduce' });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.goto('/');
  const reducedSection = reducedPage.locator('.question-section');
  await expect(reducedSection).toBeVisible();
  await expect(reducedSection).toHaveCSS('opacity', '1');
  await expect(reducedSection).not.toHaveAttribute('data-scroll-reveal-state', 'pending');
  await reducedContext.close();

  const noJsContext = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJsContext.newPage();
  await noJsPage.goto('/');
  await expect(noJsPage.locator('.question-section')).toBeVisible();
  await expect(noJsPage.locator('.question-section')).toHaveCSS('opacity', '1');
  await noJsContext.close();

  const noObserverContext = await browser.newContext();
  const noObserverPage = await noObserverContext.newPage();
  await noObserverPage.addInitScript(() => {
    Object.defineProperty(window, 'IntersectionObserver', { configurable: true, value: undefined });
  });
  await noObserverPage.goto('/');
  await expect(noObserverPage.locator('.question-section')).toBeVisible();
  await expect(noObserverPage.locator('.question-section')).toHaveCSS('opacity', '1');
  await expect(noObserverPage.locator('html')).not.toHaveAttribute('data-scroll-reveal-ready', 'true');
  await noObserverContext.close();
});

test('new directory cards reveal after filtering and do not replay seen cards after pagination', async ({ page }) => {
  await page.goto('/philosophers/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 3000 });

  const grid = page.locator('.philosopher-directory__grid');
  const firstCard = grid.locator(':scope > li[data-scroll-reveal-key]').first();
  const secondCard = grid.locator(':scope > li[data-scroll-reveal-key]').nth(1);
  const firstTitle = await firstCard.locator('h2').innerText();
  const secondTitle = await secondCard.locator('h2').innerText();
  const firstKey = await firstCard.getAttribute('data-scroll-reveal-key');
  expect(firstKey).not.toBeNull();

  await firstCard.scrollIntoViewIfNeeded();
  await expect(firstCard).toHaveAttribute('data-scroll-reveal-state', 'revealed');

  const search = page.getByRole('searchbox', { name: 'Search philosophers' });
  await search.fill(secondTitle);
  await expect(page.locator(`[data-scroll-reveal-key="${firstKey}"]`)).toHaveCount(0);
  await search.fill(firstTitle);
  const restoredCard = page.locator(`[data-scroll-reveal-key="${firstKey}"]`);
  await expect(restoredCard).toHaveAttribute('data-scroll-reveal-state', 'revealed');

  await search.fill('');
  await expect(page.locator(`[data-scroll-reveal-key="${firstKey}"]`)).toHaveAttribute('data-scroll-reveal-state', 'revealed');
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'Page 1' }).click();
  await expect(page.locator(`[data-scroll-reveal-key="${firstKey}"]`)).toHaveAttribute('data-scroll-reveal-state', 'revealed');
});

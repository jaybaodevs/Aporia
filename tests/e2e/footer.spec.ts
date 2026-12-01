import { expect, test } from '@playwright/test';

const footer = (page: import('@playwright/test').Page) => page.getByRole('contentinfo');

test('uses the new emblem in the footer and browser favicon', async ({ page }) => {
  await page.goto('/');

  const brand = footer(page).getByRole('link', { name: 'Aporia home' });
  await expect(brand.locator('img')).toHaveAttribute('src', '/brand/aporia-emblem.svg');
  await expect(brand.locator('img')).toHaveAttribute('alt', '');

  const favicon = page.locator('link[rel="icon"]');
  await expect(favicon).toHaveAttribute('href', '/brand/aporia-favicon.svg');
  const response = await page.request.get('/brand/aporia-favicon.svg');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('image/svg+xml');
});

test('renders the editorial footer on every public route and keeps the admin standalone', async ({ page }) => {
  for (const route of [
    '/',
    '/philosophers/',
    '/ideas/',
    '/library/',
    '/search/',
    '/about/',
    '/philosophers/socrates/',
    '/ideas/stoicism/',
    '/library/works/analects/',
    '/404.html',
  ]) {
    await page.goto(route);
    await expect(footer(page), route).toBeVisible();
    await expect(footer(page).getByRole('link', { name: 'Aporia home' })).toBeVisible();
    await expect(footer(page).getByRole('navigation', { name: 'The collection' })).toBeVisible();
    await expect(footer(page).getByRole('navigation', { name: 'About Aporia' })).toBeVisible();
  }

  await page.goto('/admin/');
  await expect(footer(page)).toHaveCount(0);
});

test('derives collection counts from the same published catalog as global search', async ({ page }) => {
  await page.goto('/');
  const siteFooter = footer(page);
  const displayedCounts = await siteFooter.locator('[data-collection-count]').evaluateAll((items) =>
    Object.fromEntries(items.map((item) => [item.getAttribute('data-collection-count'), item.textContent?.trim()])),
  );

  await siteFooter.getByRole('link', { name: 'Search the archive' }).click();
  const dialog = page.getByRole('dialog', { name: 'What are you seeking?' });
  await expect(dialog).toBeVisible();
  const searchCounts = await dialog.locator('.global-search-categories button').evaluateAll((buttons) =>
    Object.fromEntries(buttons.map((button) => [
      button.querySelector('span')?.textContent?.trim(),
      button.querySelector('.global-search-category-count')?.textContent?.trim(),
    ])),
  );

  expect(displayedCounts).toEqual({
    philosopher: searchCounts.Philosophers,
    idea: searchCounts.Ideas,
    work: searchCounts.Works,
  });
});

test('footer search uses the shared dialog and restores the reading position', async ({ page }) => {
  await page.goto('/about/');
  const archiveLink = footer(page).getByRole('link', { name: 'Search the archive' });
  await archiveLink.scrollIntoViewIfNeeded();
  const beforeOpen = await page.evaluate(() => window.scrollY);
  await archiveLink.click();

  const dialog = page.getByRole('dialog', { name: 'What are you seeking?' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('searchbox')).toBeFocused();
  await dialog.getByRole('button', { name: 'Close search' }).click();
  await expect(dialog).toBeHidden();
  await expect(archiveLink).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(beforeOpen);
});

test('links to stable About sections that clear the adaptive navigation', async ({ page }) => {
  await page.goto('/');
  const siteFooter = footer(page);
  for (const [label, target] of [
    ['Our identity', 'identity'],
    ['Our purpose', 'purpose'],
    ['Editorial principles', 'editorial-principles'],
    ['Sources & methodology', 'sources-methodology'],
  ]) {
    await expect(siteFooter.getByRole('link', { name: label })).toHaveAttribute('href', '/about/#' + target);
  }

  await page.goto('/about/#sources-methodology');
  const target = page.locator('#sources-methodology');
  await expect(target).toBeVisible();
  await expect.poll(() => target.locator('h2').evaluate((heading) => heading.getBoundingClientRect().top)).toBeGreaterThanOrEqual(56);
});

test('keeps the existing Wanderer credit with its homepage artwork only', async ({ page }) => {
  await page.goto('/');
  const heroCredit = page.locator('.hero__artwork figcaption');
  await expect(heroCredit.getByRole('link', { name: 'Wikimedia Commons' })).toHaveAttribute(
    'href',
    'https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg',
  );
  await expect(footer(page)).not.toContainText('Wanderer above the Sea of Fog');

  await page.goto('/about/');
  await expect(footer(page)).not.toContainText('Wanderer above the Sea of Fog');
  await expect(footer(page).getByRole('link', { name: /editorial methodology/i })).toHaveAttribute('href', '/about/#sources-methodology');
});

test('keeps footer layout within desktop, tablet, and phone viewports', async ({ page }) => {
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(footer(page)).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
    }));
    expect(dimensions.documentWidth, 'footer must not cause horizontal overflow at ' + width + 'px').toBeLessThanOrEqual(dimensions.viewportWidth);

    const columns = await footer(page).locator('.site-footer__main').evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    const expectedColumns = width <= 360 ? 1 : width <= 900 ? 2 : 3;
    expect(columns, 'footer navigation composition at ' + width + 'px').toBe(expectedColumns);
  }
});

test('returns to the top and shows a compact closing treatment on home and About', async ({ page }) => {
  await page.goto('/');
  await expect(footer(page).locator('.site-footer__closing h2')).toHaveCount(0);
  await footer(page).getByRole('link', { name: /back to top/i }).scrollIntoViewIfNeeded();
  await footer(page).getByRole('link', { name: /back to top/i }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator('.compact-header')).toHaveAttribute('data-visible', 'false');

  await page.goto('/philosophers/');
  await expect(footer(page).locator('.site-footer__closing h2')).toBeVisible();
  await expect(footer(page).locator('.site-footer__closing h2')).toContainText('There is always another');
  await expect(footer(page).locator('.site-footer__copyright')).toContainText(String(new Date().getFullYear()));

  await page.goto('/about/');
  await expect(footer(page).locator('.site-footer__closing h2')).toHaveCount(0);
});

test('prevents horizontal overflow and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const motion = await footer(page).getByRole('link', { name: /back to top/i }).evaluate((link) => ({
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    transitionDuration: getComputedStyle(link).transitionDuration,
  }));
  expect(motion.scrollBehavior).toBe('auto');
  expect(Number.parseFloat(motion.transitionDuration) * 1000).toBeLessThanOrEqual(0.01);
});

test('keeps footer hover and keyboard focus styling legible in light mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const siteFooter = footer(page);
  const topLink = siteFooter.getByRole('link', { name: /back to top/i });
  await topLink.hover();
  await expect(topLink).toHaveCSS('color', 'rgb(187, 161, 122)');

  const firstCollectionLink = siteFooter.getByRole('navigation', { name: 'The collection' }).getByRole('link', { name: 'Philosophers' });
  await firstCollectionLink.focus();
  await page.keyboard.press('Tab');
  const focusedLink = siteFooter.locator(':focus');
  await expect(focusedLink).toHaveText('Ideas');
  expect(await focusedLink.evaluate((link) => link.matches(':focus-visible'))).toBe(true);
  await expect(focusedLink).toHaveCSS('outline-width', '2px');
});

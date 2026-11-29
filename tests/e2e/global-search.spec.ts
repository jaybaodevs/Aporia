import { expect, test } from '@playwright/test';

const dialog = (page: import('@playwright/test').Page) => page.getByRole('dialog', { name: 'What are you seeking?' });
const queryInput = (page: import('@playwright/test').Page) => page.getByRole('searchbox', { name: 'Search philosophers, ideas, and works' });

test('opens in place from the global navigation, locks scroll, and restores focus', async ({ page }) => {
  await page.goto('/ideas/');
  const trigger = page.locator('.main-navigation').getByRole('button', { name: /open search/i });
  await page.evaluate(() => window.scrollTo(0, 320));
  const scrollPosition = await page.evaluate(() => window.scrollY);
  await page.keyboard.press('Control+k');

  await expect(dialog(page)).toBeVisible();
  await expect(queryInput(page)).toBeFocused();
  expect(new URL(page.url()).pathname).toBe('/ideas/');
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

  await dialog(page).getByRole('button', { name: 'Close search' }).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog(page).getByRole('button', { name: /^Search / }).last()).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollPosition);
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');

  await trigger.click();
  await dialog(page).getByRole('button', { name: 'Close search' }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('uses Ctrl+K and Cmd+K while ignoring unrelated editable controls', async ({ page }) => {
  await page.goto('/about/');
  await page.keyboard.press('Control+k');
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();

  await page.keyboard.press('Meta+k');
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();

  await page.evaluate(() => {
    const field = document.createElement('input');
    field.setAttribute('aria-label', 'Unrelated field');
    document.body.append(field);
    field.focus();
  });
  await page.keyboard.press('Control+k');
  await expect(dialog(page)).toHaveCount(0);

  await page.locator('.site-header .wordmark').focus();
  await page.keyboard.press('Control+k');
  await expect(dialog(page)).toBeVisible();
});

test('searches published entries with category filters, ranking, and grouped results', async ({ page }) => {
  await page.goto('/about/');
  await page.getByRole('button', { name: /open search/i }).click();
  await expect(dialog(page).locator('.global-search-result__artwork img')).toHaveCount(0);
  await queryInput(page).fill('  confucius  ');

  await expect(dialog(page).getByRole('heading', { name: 'Philosophers', level: 2 })).toBeVisible();
  await expect(dialog(page).getByRole('heading', { name: 'Ideas', level: 2 })).toBeVisible();
  await expect(dialog(page).getByRole('heading', { name: 'Works', level: 2 })).toBeVisible();
  await expect(dialog(page).locator('.global-search-groups .global-search-result').first()).toHaveAttribute('href', '/philosophers/confucius/');
  const resultImage = dialog(page).locator('.global-search-result__artwork img').first();
  await expect(resultImage).toHaveAttribute('loading', 'lazy');
  await expect(resultImage).toHaveAttribute('decoding', 'async');
  const philosopherResults = dialog(page).getByRole('region', { name: 'Philosophers' }).locator('ul');
  await expect.poll(() => philosopherResults.evaluate((list) => getComputedStyle(list).display)).toBe('block');
  await expect.poll(() => dialog(page).locator('.global-search-result__title').first().evaluate((title) => getComputedStyle(title).textTransform)).toBe('none');

  await dialog(page).getByRole('button', { name: 'Works' }).click();
  await expect(dialog(page).getByRole('heading', { name: 'Works', level: 2 })).toBeVisible();
  await expect(dialog(page).getByRole('heading', { name: 'Philosophers', level: 2 })).toHaveCount(0);
  await expect(dialog(page).getByRole('link', { name: 'The Analects', exact: true })).toHaveAttribute('href', '/library/works/analects/');

  await dialog(page).getByRole('button', { name: 'Ideas' }).click();
  await queryInput(page).fill('  REN (仁)  ');
  await expect(dialog(page).getByRole('link', { name: 'Ren (仁)', exact: true })).toHaveAttribute('href', '/ideas/ren/');
});

test('matches Latin diacritics without losing the published title', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /open search/i }).click();
  await queryInput(page).fill('rene descartes');
  await expect(dialog(page).getByRole('link', { name: 'René Descartes', exact: true })).toHaveAttribute('href', '/philosophers/rene-descartes/');
});

test('ranks exact names first and searches original work titles', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /open search/i }).click();
  await queryInput(page).fill('Nietzsche');
  await expect(dialog(page).locator('.global-search-groups .global-search-result').first()).toHaveAttribute('href', '/philosophers/friedrich-nietzsche/');

  await dialog(page).getByRole('button', { name: 'Works' }).click();
  await queryInput(page).fill('Also sprach Zarathustra');
  await expect(dialog(page).getByRole('link', { name: 'Thus Spoke Zarathustra', exact: true })).toHaveAttribute('href', '/library/works/thus-spoke-zarathustra/');
});

test('shows curated suggestions before typing and persists clearable recent searches', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /open search/i }).click();
  await expect(dialog(page).getByRole('heading', { name: 'Suggested searches' })).toBeVisible();
  await expect(dialog(page).getByRole('button', { name: /search .*nihilism/i })).toBeVisible();

  await queryInput(page).fill('  stoicism  ');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('aporia-recent-searches') ?? '[]'))).toContain('stoicism');
  await dialog(page).getByRole('button', { name: 'Clear query' }).click();
  await expect(dialog(page).getByRole('button', { name: 'Use recent search: stoicism' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /open search/i }).click();
  await expect(dialog(page).getByRole('button', { name: 'Use recent search: stoicism' })).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Clear recent searches' }).click();
  await expect(dialog(page).getByRole('button', { name: 'Use recent search: stoicism' })).toHaveCount(0);
});

test('supports arrow selection and Enter navigation, and reveals more results by group', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /open search/i }).click();
  await queryInput(page).fill('stoic');
  const firstResult = dialog(page).locator('.global-search-groups .global-search-result').first();
  const firstHref = await firstResult.getAttribute('href');
  expect(firstHref).not.toBeNull();
  const selectedUrl = new URL(firstHref!, page.url()).toString();
  await page.keyboard.press('ArrowDown');
  await expect(firstResult).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowDown');
  const secondResult = dialog(page).locator('.global-search-groups .global-search-result').nth(1);
  await expect(secondResult).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('ArrowUp');
  await expect(firstResult).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(selectedUrl);
  await expect(dialog(page)).toBeHidden();

  await page.goto('/');
  await page.getByRole('button', { name: /open search/i }).click();
  await queryInput(page).fill('philosophy');
  const philosopherGroup = dialog(page).getByRole('region', { name: 'Philosophers' });
  const initialCount = await philosopherGroup.getByRole('link').count();
  const showMore = philosopherGroup.getByRole('button', { name: 'Show more Philosophers' });
  await expect(showMore).toBeVisible();
  expect(initialCount).toBe(4);
  await showMore.click();
  await expect(philosopherGroup.getByRole('link')).toHaveCount(initialCount + 6);
});

test('clicking a result closes the dialog and opens its existing detail route', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /open search/i }).click();
  await queryInput(page).fill('The Analects');
  await dialog(page).getByRole('link', { name: 'The Analects', exact: true }).click();

  await expect(page).toHaveURL(/\/library\/works\/analects\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'The Analects' })).toBeVisible();
});

test('opens from both homepage search actions without changing the route', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Search the library' }).click();
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: 'Search the library' })).toBeFocused();
  await page.getByRole('link', { name: 'Search all entries' }).click();
  await expect(dialog(page)).toBeVisible();
  expect(new URL(page.url()).pathname).toBe('/');

  await page.goto('/not-a-published-page/');
  await page.getByRole('link', { name: 'Search the library' }).click();
  await expect(dialog(page)).toBeVisible();
});

test('keeps legacy Search URLs and their query and type parameters compatible', async ({ page }) => {
  await page.goto('/search/?q=Confucius&type=work');
  await expect(dialog(page)).toBeVisible();
  await expect(queryInput(page)).toHaveValue('Confucius');
  await expect(dialog(page).getByRole('button', { name: 'Works' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog(page).getByRole('link', { name: 'The Analects', exact: true })).toBeVisible();
});

test('keeps the legacy Search page usable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:' + (process.env.APORIA_TEST_PORT ?? '4174') + '/search/');
  await expect(page.getByRole('searchbox', { name: 'Search the library' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search the library' }).fill('basil');
  await expect(page.getByRole('link', { name: /Friedrich Nietzsche/i })).toBeVisible();
  await context.close();
});

test('offers a useful no-match reset for query and category', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /open search/i }).click();
  await dialog(page).getByRole('button', { name: 'Works' }).click();
  await queryInput(page).fill('no such published entry');
  await expect(dialog(page).getByText('No matching entries.', { exact: true })).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Reset search' }).click();
  await expect(dialog(page).getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog(page).getByRole('heading', { name: 'Suggested searches' })).toBeVisible();
});

test('keeps search out of the private admin and prevents phone-width overflow', async ({ page }) => {
  await page.goto('/admin/');
  await expect(page.getByRole('button', { name: /open search/i })).toHaveCount(0);
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const nav = page.locator('.main-navigation');
  await expect(nav.getByRole('button', { name: /open search/i })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  const width = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
  expect(width.document).toBeLessThanOrEqual(width.viewport);
  await nav.getByRole('button', { name: /open search/i }).click();
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page).getByRole('button', { name: 'Close search' })).toBeVisible();
  const overlayWidth = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
  expect(overlayWidth.document).toBeLessThanOrEqual(overlayWidth.viewport);
});

test('keeps the dialog motion restrained when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: /open search/i }).click();
  const animationDuration = await dialog(page).evaluate((element) => getComputedStyle(element).animationDuration);
  const durationInSeconds = animationDuration.endsWith('ms')
    ? Number.parseFloat(animationDuration) / 1000
    : Number.parseFloat(animationDuration);
  expect(durationInSeconds).toBeLessThan(0.001);
});

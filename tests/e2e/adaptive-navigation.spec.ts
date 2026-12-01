import { expect, test } from '@playwright/test';

test('shows the complete logo in the expanded desktop and tablet masthead', async ({ page }) => {
  for (const width of [1440, 1024, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');

    const brand = page.locator('.masthead__brand');
    await expect(brand).toHaveAccessibleName('Aporia home');
    await expect(brand.locator('.masthead__logo--primary')).toBeVisible();
    await expect(brand.locator('.masthead__compact-lockup')).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
    await expect(page.getByRole('button', { name: /open search/i })).toBeVisible();
    const logoLoads = await brand.locator('.masthead__logo--primary').evaluate((image: HTMLImageElement) => image.naturalWidth > 0);
    expect(logoLoads).toBe(true);

    if (width === 1440) {
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(brand).toBeFocused();
      const focusOutline = await brand.evaluate((link) => getComputedStyle(link).outlineStyle);
      expect(focusOutline).not.toBe('none');
    }
  }
});

test('centers the complete primary lockup and centers its tagline under the wordmark', async ({ page }) => {
  await page.goto('/brand/aporia-logo-primary.svg');

  const geometry = await page.locator('svg').evaluate((svg) => {
    const wordmark = svg.querySelector('.wordmark')!.getBBox();
    const tagline = svg.querySelector('.tagline')!.getBBox();
    const emblem = svg.querySelector('g')!;
    const emblemBox = emblem.getBBox();
    const matrix = emblem.transform.baseVal.consolidate()!.matrix;
    const emblemLeft = emblemBox.x * matrix.a + matrix.e;
    const emblemRight = (emblemBox.x + emblemBox.width) * matrix.a + matrix.e;
    const left = Math.min(emblemLeft, wordmark.x, tagline.x);
    const right = Math.max(emblemRight, wordmark.x + wordmark.width, tagline.x + tagline.width);
    const viewBoxWidth = Number(svg.viewBox.baseVal.width);

    return {
      taglineWordmarkOffset: Math.abs((tagline.x + tagline.width / 2) - (wordmark.x + wordmark.width / 2)),
      lockupCanvasOffset: Math.abs((left + right) / 2 - viewBoxWidth / 2),
    };
  });

  expect(geometry.taglineWordmarkOffset).toBeLessThanOrEqual(1);
  expect(geometry.lockupCanvasOffset).toBeLessThanOrEqual(1);
});

test('uses the compact emblem and wordmark without shifting page content', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const mainTop = await page.locator('main').evaluate((main) => main.getBoundingClientRect().top + window.scrollY);

  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 800); });
  const compact = page.locator('.compact-header');
  await expect(compact).toHaveAttribute('data-visible', 'true');
  const brand = compact.locator('.compact-header__brand');
  await expect(brand).toHaveAccessibleName('Aporia home');
  await expect(brand.locator('img')).toBeVisible();
  await expect(compact.getByRole('navigation', { name: 'Compact navigation' })).toBeVisible();
  await expect(compact.getByRole('button', { name: /open search/i })).toBeVisible();
  const mainTopAfter = await page.locator('main').evaluate((main) => main.getBoundingClientRect().top + window.scrollY);
  expect(Math.abs(mainTopAfter - mainTop)).toBeLessThanOrEqual(1);
});

test('uses the shorter horizontal logo on mobile and retains menu and search', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const brand = page.locator('.masthead__brand');
  await expect(brand.locator('.masthead__compact-lockup')).toBeVisible();
  await expect(brand.locator('.masthead__logo--primary')).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.getByRole('button', { name: /open search/i })).toBeVisible();

  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 800); });
  const compact = page.locator('.compact-header');
  await expect(compact).toHaveAttribute('data-visible', 'true');
  await expect(compact.locator('.compact-header__brand img')).toBeVisible();
  await compact.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(compact.getByRole('link', { name: 'About', exact: true })).toBeVisible();
  await compact.getByRole('button', { name: /open search/i }).click();
  await expect(page.getByRole('dialog', { name: 'What are you seeking?' })).toBeVisible();
});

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

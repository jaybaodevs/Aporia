import { expect, test } from '@playwright/test';

test('reveals every public directory dropdown and keeps menus inside the viewport', async ({ page }) => {
  const dropdownGroups = [
    ['/philosophers/', ['Historical period', 'Sort philosophers', 'Philosophers per page']],
    ['/ideas/', ['Category', 'Sort ideas', 'Ideas per page']],
    ['/library/', ['Filter by author', 'Filter by period', 'Sort works', 'Works per page']],
  ] as const;

  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const [path, labels] of dropdownGroups) {
      await page.goto(path);
      for (const label of labels) {
        const trigger = page.getByRole('button', { name: label });
        const toolbar = page.locator('.philosopher-directory__toolbar, .idea-directory__toolbar, .work-directory__toolbar');
        const toolbarHeightBefore = (await toolbar.boundingBox())!.height;
        await trigger.click();

        const menu = page.locator('.directory-select__menu');
        await expect(menu).toHaveAttribute('data-state', 'open');
        if (label.includes('per page')) await expect(menu.locator('.directory-select__menu-heading')).toHaveCount(0);
        await expect(menu.getByRole('menuitemradio').first()).toBeVisible();
        await expect(menu.getByRole('menuitemradio').first()).toBeFocused();
        await expect.poll(() => menu.getByRole('menuitemradio').first().evaluate((option) => getComputedStyle(option).opacity)).toBe('1');

        const gold = await trigger.evaluate((element) => {
          const swatch = document.createElement('span');
          swatch.style.color = 'var(--dropdown-gold)';
          document.body.append(swatch);
          const color = getComputedStyle(swatch).color;
          swatch.remove();
          return color;
        });
        await expect.poll(() => trigger.evaluate((element) => getComputedStyle(element).borderTopColor)).toBe(gold);

        const timings = await menu.evaluate((element) => ({
          panel: getComputedStyle(element).transitionDuration,
          option: getComputedStyle(element.querySelectorAll('.directory-select__option')[1]).animationDuration,
          chevron: getComputedStyle(element.parentElement!.querySelector('.directory-select__chevron')!).transitionDuration,
          check: getComputedStyle(element.querySelector('.directory-select__check')!).color,
        }));
        expect(timings.panel).toBe('0.22s, 0.22s');
        expect(timings.option).toBe('0.24s');
        expect(timings.chevron).toBe('0.22s');
        expect(timings.check).toBe(gold);

        expect((await toolbar.boundingBox())!.height).toBe(toolbarHeightBefore);

        if (path === '/philosophers/' && label === 'Historical period') {
          await page.waitForTimeout(450);
          await page.screenshot({ path: `test-results/dropdown-open-${width}.png` });
        }
        if (width === 390 && path === '/library/' && label === 'Filter by author') {
          expect(await menu.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
          await page.waitForTimeout(450);
          await page.screenshot({ path: 'test-results/dropdown-author-menu-390.png' });
        }

        const bounds = await menu.boundingBox();
        expect(bounds).not.toBeNull();
        expect(bounds!.x).toBeGreaterThanOrEqual(0);
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
        expect(bounds!.y).toBeGreaterThanOrEqual(0);
        expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(844);

        await page.keyboard.press('Escape');
        await expect(menu).toHaveAttribute('data-state', 'closed');
        await expect(menu).toHaveCSS('transition-duration', '0.15s');
        await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        await expect(menu).toHaveAttribute('aria-hidden', 'true');
        await expect(menu).toHaveJSProperty('inert', true);
        await expect(menu).toHaveCount(0, { timeout: 500 });
      }
    }
  }
});

test('stagger delay is capped and focused options remain immediately usable', async ({ page }) => {
  await page.goto('/library/');
  const trigger = page.getByRole('button', { name: 'Filter by author' });
  await trigger.focus();
  await trigger.press('ArrowDown');

  const menu = page.locator('.directory-select__menu');
  const options = menu.getByRole('menuitemradio');
  await expect(options.first()).toBeFocused();
  await expect(options.first()).toHaveAttribute('aria-checked', 'true');

  const delays = await options.evaluateAll((items) => items.map((item) => getComputedStyle(item).animationDelay));
  expect(delays[1]).toBe('0.04s');
  expect(delays[2]).toBe('0.08s');
  expect(delays[4]).toBe('0.16s');
  expect(delays.at(-1)).toBe('0.16s');

  await page.keyboard.press('ArrowDown');
  await expect(options.nth(1)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();

  await trigger.click();
  await menu.getByRole('menuitemradio', { name: 'Plato', exact: true }).click();
  await expect(trigger).toContainText('Plato');
  await expect(menu).toHaveAttribute('data-state', 'closed');
});

test('reopens cleanly during the faster closing transition', async ({ page }) => {
  await page.goto('/philosophers/');
  const trigger = page.getByRole('button', { name: 'Sort philosophers' });
  await trigger.click();
  const menu = page.locator('.directory-select__menu');
  await expect(menu).toHaveAttribute('data-state', 'open');

  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('data-state', 'closed');
  await trigger.click();
  await expect(menu).toHaveAttribute('data-state', 'open');
  await page.waitForTimeout(175);
  await expect(menu).toBeAttached();
  await expect(menu).toHaveAttribute('data-state', 'open');
});

test('disables panel and option motion when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/ideas/');
  await page.getByRole('button', { name: 'Category' }).click();

  const menu = page.locator('.directory-select__menu');
  await expect(menu).toHaveAttribute('data-state', 'open');
  const motion = await menu.evaluate((element) => ({
    transitionDuration: getComputedStyle(element).transitionDuration,
    optionAnimation: getComputedStyle(element.querySelector('.directory-select__option')!).animationName,
    chevronTransition: getComputedStyle(element.parentElement!.querySelector('.directory-select__chevron')!).transitionDuration,
  }));
  expect(motion.transitionDuration).toBe('0s');
  expect(motion.optionAnimation).toBe('none');
  expect(motion.chevronTransition).toBe('0s');
});

test('uses the animated shared dropdown for the search page content filter', async ({ page }) => {
  await page.goto('/search/');
  await page.keyboard.press('Escape');
  await page.getByRole('searchbox', { name: 'Search the library' }).fill('Zarathustra');
  const trigger = page.getByRole('button', { name: 'Content type' });
  await trigger.click();
  const menu = page.locator('.directory-select__menu');
  await expect(menu).toHaveAttribute('data-state', 'open');
  await expect(menu.locator('.directory-select__menu-heading')).toHaveCount(0);
  await menu.getByRole('menuitemradio', { name: 'Works', exact: true }).click();

  await expect(trigger).toContainText('Works');
  await expect(page.getByRole('link', { name: 'Thus Spoke Zarathustra', exact: true })).toBeVisible();
  await expect(page.locator('.entry-card--work')).not.toHaveCount(0);
  await expect(page.locator('.entry-card--philosopher')).toHaveCount(0);
});

test('supports touch selection and outside dismissal on a mobile viewport', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();

  await page.goto('/ideas/');
  const trigger = page.getByRole('button', { name: 'Category' });
  await trigger.tap();
  const menu = page.locator('.directory-select__menu');
  await expect(menu).toHaveAttribute('data-state', 'open');
  const option = menu.getByRole('menuitemradio').nth(1);
  const optionLabel = (await option.innerText()).trim();
  await option.tap();
  await expect(trigger).toContainText(optionLabel);
  await expect(menu).toHaveAttribute('data-state', 'closed');

  await trigger.tap();
  await expect(menu).toHaveAttribute('data-state', 'open');
  await page.getByRole('searchbox', { name: 'Search ideas' }).tap();
  await expect(menu).toHaveAttribute('data-state', 'closed');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await context.close();
});

test('styles the shared menus with editorial surfaces, selection, hover, and keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/library/');

  const trigger = page.getByRole('button', { name: 'Filter by author' });
  await trigger.focus();
  await trigger.press('ArrowDown');
  const menu = page.locator('.directory-select__menu');
  await expect(menu).toHaveAttribute('data-state', 'open');
  const heading = menu.locator('.directory-select__menu-heading');
  await expect(heading).toHaveText('Browse by author');
  await expect(heading).toHaveCSS('text-transform', 'uppercase');
  await expect(menu).toHaveCSS('background-color', 'rgb(33, 29, 24)');
  await expect(menu).toHaveCSS('border-top-color', 'rgb(118, 99, 72)');

  const selected = menu.getByRole('menuitemradio', { name: 'All authors', exact: true });
  await expect(selected).toHaveClass(/directory-select__option--general/);
  await expect(selected).toHaveCSS('background-color', 'rgb(48, 41, 31)');
  await expect(selected).toHaveCSS('color', 'rgb(187, 161, 122)');
  await expect(selected).toHaveCSS('border-left-width', '2px');
  await expect(selected.locator('.directory-select__check')).toHaveText('✓');
  await expect(selected).toHaveCSS('min-height', '42.4px');

  const unchecked = menu.getByRole('menuitemradio').nth(1);
  const selectedCheckWidth = await selected.locator('.directory-select__check').evaluate((element) => element.getBoundingClientRect().width);
  const uncheckedCheckWidth = await unchecked.locator('.directory-select__check').evaluate((element) => element.getBoundingClientRect().width);
  expect(uncheckedCheckWidth).toBe(selectedCheckWidth);
  await unchecked.hover();
  await expect(unchecked).toHaveCSS('background-color', 'rgb(48, 41, 31)');
  await expect(unchecked).toHaveCSS('color', 'rgb(234, 227, 213)');
  await unchecked.focus();
  await expect(unchecked).toHaveCSS('outline-color', 'rgb(187, 161, 122)');
  await expect(unchecked).toHaveCSS('outline-offset', '-2px');

  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveCSS('outline-color', 'rgb(187, 161, 122)');
});

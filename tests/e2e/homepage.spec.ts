import { expect, test } from '@playwright/test';

test('introduces Aporia and links into the static library', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Aporia/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main-content');

  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  for (const [label, path] of [
    ['Home', '/'],
    ['Philosophers', '/philosophers/'],
    ['Ideas', '/ideas/'],
    ['Library', '/library/'],
    ['Search', '/search/'],
    ['About', '/about/'],
  ]) {
    await expect(navigation.getByRole('link', { name: label })).toHaveAttribute('href', path);
  }
});

test('loads its local artwork with descriptive alternative text', async ({ page }) => {
  await page.goto('/');

  const artwork = page.getByRole('img', { name: /lone traveler.*mist.*mountains/i });
  await expect(artwork).toBeVisible();
  await expect(artwork).toHaveAttribute('src', '/images/wanderer-above-fog.jpg');
  expect((await artwork.getAttribute('alt'))?.trim().length).toBeGreaterThan(0);
  expect(await artwork.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});

test('supports the system dark color scheme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');

  const pageColor = await page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor);
  expect(pageColor).toBe('rgb(20, 20, 18)');
});

test('respects the reduced-motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const motion = await page.locator('.main-navigation a').first().evaluate((link) => ({
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    transitionDuration: getComputedStyle(link).transitionDuration,
  }));

  expect(motion.scrollBehavior).toBe('auto');
  expect(Number.parseFloat(motion.transitionDuration) * 1000).toBeLessThanOrEqual(0.01);
});
test('exposes the skip link as the first keyboard stop', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');

  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
});

test('loads without uncaught browser errors', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('keeps the mobile artwork framed and homepage shelves styled', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const artwork = await page.locator('.hero__artwork img').boundingBox();
  expect(artwork?.height).toBeLessThan(500);
  const captionGap = await page.locator('.hero__artwork').evaluate((figure) => {
    const frame = getComputedStyle(figure, '::before');
    const frameBottom = figure.getBoundingClientRect().bottom - Number.parseFloat(frame.bottom);
    const captionTop = figure.querySelector('figcaption')?.getBoundingClientRect().top ?? 0;
    return captionTop - frameBottom;
  });
  expect(captionGap).toBeGreaterThanOrEqual(0);
  await expect(page.locator('.shelf-list')).toHaveCSS('display', 'grid');
  await expect(page.locator('.featured-section .entry-list')).toHaveCSS('list-style-type', 'none');
});
for (const width of [1440, 1024, 768, 390]) {
  test('fits the ' + width + 'px viewport without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');

    const dimensions = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
    }));

    expect(dimensions.documentWidth).toBeLessThanOrEqual(dimensions.viewportWidth);
  });
}

test('keeps homepage entry cards readable on phone widths', async ({ page }) => {
  const cards = page.locator('.featured-section .entry-card');

  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    expect(await cards.count()).toBeGreaterThan(0);

    for (let index = 0; index < await cards.count(); index += 1) {
      const layout = await cards.nth(index).evaluate((card) => {
        const bounds = (element: Element | null) => {
          if (!element) return null;
          const rect = element.getBoundingClientRect();
          return {
            x: Math.round(rect.x),
            y: Math.round(rect.y),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          };
        };

        return {
          card: bounds(card),
          heading: bounds(card.querySelector('h2')),
          category: bounds(card.querySelector('.eyebrow')),
          summary: bounds(card.querySelector('.entry-card__summary')),
          detail: bounds(card.querySelector('.entry-card__detail')),
        };
      });

      expect(layout.heading, 'entry heading should render').not.toBeNull();
      expect(layout.category, 'entry category should render').not.toBeNull();
      expect(layout.summary, 'entry summary should render').not.toBeNull();
      expect(layout.category?.x, 'category should align with the title').toBe(layout.heading?.x);
      expect(layout.summary?.x, 'summary should align with the title').toBe(layout.heading?.x);
      expect(layout.summary?.width, 'summary should use most of the card width').toBeGreaterThan(
        (layout.card?.width ?? 0) * 0.8,
      );
      expect(layout.category?.y, 'category should follow the title').toBeGreaterThanOrEqual(
        (layout.heading?.y ?? 0) + (layout.heading?.height ?? 0),
      );

      if (layout.detail) {
        expect(layout.detail.x, 'metadata should align with the title').toBe(layout.heading?.x);
      }
    }
  }
});



test('provides a loadable browser icon for the Aporia wordmark', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
  const icon = await page.evaluate(async () => {
    const response = await fetch('/favicon.svg');
    return {
      status: response.status,
      contentType: response.headers.get('content-type'),
    };
  });

  expect(icon.status).toBe(200);
  expect(icon.contentType).toContain('image/svg+xml');
});



test('shows the attributed full-screen Socrates quote and locally served credited portrait', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const section = page.locator('.quote-spotlight');
  await expect(section).toBeVisible();
  await expect(section.getByRole('blockquote')).toContainText('The unexamined life is not worth living.');
  await expect(section.getByText('Socrates, as represented by Plato', { exact: true })).toBeVisible();
  await expect(section.getByText(/Apology 38a.*Benjamin Jowett/i)).toBeVisible();
  await expect(section.getByText('At the trial', { exact: true })).toBeVisible();
  await expect(section.getByRole('link', { name: 'Learn more' })).toHaveAttribute('href', '/philosophers/socrates/');
  await expect(section.getByRole('link', { name: 'Joseolgon', exact: true })).toHaveAttribute(
    'href',
    'https://commons.wikimedia.org/wiki/File:Bust_of_Socrates.jpg',
  );
  await expect(section.getByRole('link', { name: 'CC BY 4.0', exact: true })).toHaveAttribute(
    'href',
    'https://creativecommons.org/licenses/by/4.0/',
  );

  const portrait = section.getByRole('img', { name: /Socrates.*Vatican/i });
  await expect(portrait).toHaveAttribute('src', '/images/socrates-bust.jpg');
  await portrait.scrollIntoViewIfNeeded();
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  const bounds = await section.boundingBox();
  expect(bounds?.height).toBeGreaterThanOrEqual(900);

  await expect(page.locator('.featured-section .entry-card')).toHaveCount(6);
});

test('keeps the quote spotlight readable and unclipped on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const section = page.locator('.quote-spotlight');
  await expect(section).toBeVisible();
  await expect(section.getByRole('blockquote')).toBeVisible();
  await expect(section.getByRole('link', { name: 'Learn more' })).toBeVisible();

  const layout = await section.evaluate((element) => {
    const image = element.querySelector('img')?.getBoundingClientRect();
    const quote = element.querySelector('blockquote')?.getBoundingClientRect();
    return {
      imageBottom: image?.bottom ?? 0,
      quoteTop: quote?.top ?? 0,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
      sectionBottom: element.getBoundingClientRect().bottom,
    };
  });
  expect(layout.quoteTop).toBeGreaterThan(layout.imageBottom);
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.sectionBottom).toBeGreaterThan(844);
});

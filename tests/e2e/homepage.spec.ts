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
    ['About', '/about/'],
  ]) {
    await expect(navigation.getByRole('link', { name: label })).toHaveAttribute('href', path);
  }
  await expect(navigation.getByRole('link', { name: 'Search' })).toHaveCount(0);
  await expect(page.locator('.main-navigation').getByRole('button', { name: /open search/i })).toBeVisible();
});

test('keeps the homepage question links the same height on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const heights = await page.locator('.question-list a').evaluateAll((links) =>
    links.map((link) => Math.round(link.getBoundingClientRect().height)),
  );

  expect(heights).toHaveLength(3);
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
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
  await expect(page.locator('#site-launch-screen')).toBeHidden();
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

  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/brand/aporia-favicon.svg');
  const icon = await page.evaluate(async () => {
    const response = await fetch('/brand/aporia-favicon.svg');
    return {
      status: response.status,
      contentType: response.headers.get('content-type'),
    };
  });

  expect(icon.status).toBe(200);
  expect(icon.contentType).toContain('image/svg+xml');
});



test('shows a sourced featured quote with credited artwork and philosopher link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const section = page.locator('.quote-spotlight');
  await expect(section).toBeVisible();
  await expect(section.getByRole('blockquote')).toBeVisible();
  await expect(section.locator('.quote-spotlight__author')).toBeVisible();
  await expect(section.locator('.quote-spotlight__source')).toBeVisible();
  await expect(section.getByText('The context', { exact: true })).toBeVisible();
  await expect(section.getByRole('link', { name: 'Source' })).toHaveAttribute('href', /^https:\/\//);
  await expect(section.getByRole('link', { name: /Explore the philosophy/ })).toHaveAttribute('href', /^\/philosophers\//);
  await expect(section.locator('figcaption')).toBeVisible();

  const portrait = section.locator('img');
  await expect(portrait).toHaveAttribute('alt', /.+/);
  await expect(portrait).toHaveCSS('object-fit', 'cover');
  const frame = await section.locator('.quote-spotlight__portrait-frame').boundingBox();
  expect(frame?.width).toBeLessThanOrEqual(280);
  expect(frame?.height).toBeGreaterThanOrEqual(300);
  expect(frame?.height).toBeLessThanOrEqual(360);
  const bounds = await section.boundingBox();
  expect(bounds?.height).toBeGreaterThan(380);

  await expect(page.locator('.featured-section .entry-card')).toHaveCount(6);
});

test('keeps the quote spotlight readable and unclipped on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const section = page.locator('.quote-spotlight');
  await expect(section).toBeVisible();
  await expect(section.getByRole('blockquote')).toBeVisible();
  await expect(section.getByRole('link', { name: 'Source' })).toBeVisible();
  await expect(section.getByRole('link', { name: /Explore the philosophy/ })).toBeVisible();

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

test('uses the editorial quote layout and links question prompts to existing ideas', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const section = page.locator('.quote-spotlight');
  const shell = await section.evaluate((element) => {
    const style = getComputedStyle(element);
    const surfaceProbe = document.createElement('div');
    surfaceProbe.style.backgroundColor = 'var(--surface)';
    document.body.append(surfaceProbe);
    const surface = getComputedStyle(surfaceProbe).backgroundColor;
    surfaceProbe.remove();
    return {
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height,
      contentWidth: element.querySelector('.quote-spotlight__inner')?.getBoundingClientRect().width ?? 0,
      usesSurfaceBackground: style.backgroundColor === surface,
      topBorder: parseFloat(style.borderTopWidth),
      bottomBorder: parseFloat(style.borderBottomWidth),
    };
  });
  expect(shell.width).toBeGreaterThanOrEqual(1430);
  expect(shell.contentWidth).toBeLessThan(shell.width * 0.8);
  expect(shell.contentWidth).toBeGreaterThan(shell.width * 0.7);
  expect(shell.height).toBeGreaterThanOrEqual(600);
  expect(shell.usesSurfaceBackground).toBe(true);
  expect(shell.topBorder).toBe(0);
  expect(shell.bottomBorder).toBeGreaterThan(0);

  const grid = await section.evaluate((section) => {
    const rect = (selector: string) => {
      const bounds = section.querySelector(selector)?.getBoundingClientRect();
      return { left: bounds?.left ?? 0, top: bounds?.top ?? 0 };
    };
    return {
      portrait: rect('.quote-spotlight__portrait'), content: rect('.quote-spotlight__content'),
      source: rect('.quote-spotlight__source'), context: rect('.quote-spotlight__context'),
    };
  });
  expect(grid.portrait.left).toBeLessThan(grid.content.left);
  expect(grid.source.top).toBeLessThan(grid.context.top);

  const questions = page.locator('.question-list a');
  await expect(questions).toHaveCount(3);
  for (const link of await questions.all()) {
    const href = await link.getAttribute('href');
    const response = await page.request.get(href!);
    expect(response.status()).toBe(200);
  }
});

test('keeps quote metadata in place as the quotation length changes', async ({ page }) => {
  await page.addInitScript(() => { Date.now = () => 9 * 60_000; });
  for (const viewport of [{ width: 1440, height: 900 }, { width: 768, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const quote = page.locator('.quote-spotlight blockquote p');
    const author = page.locator('.quote-spotlight__author');
    await quote.evaluate((element) => { element.textContent = 'Short quote.'; });
    const initialTop = await author.evaluate((element) => element.getBoundingClientRect().top);
    await quote.evaluate((element) => {
      element.textContent = 'Is it not pleasant to learn with a constant perseverance and application?';
    });
    const longQuoteTop = await author.evaluate((element) => element.getBoundingClientRect().top);
    const longQuoteBottom = await quote.evaluate((element) => element.getBoundingClientRect().bottom);
    expect(Math.abs(longQuoteTop - initialTop)).toBeLessThan(2);
    expect(longQuoteBottom).toBeLessThanOrEqual(longQuoteTop);
  }
});

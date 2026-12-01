import { expect, test } from '@playwright/test';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

test('work pages give credited authors their own compact section', async ({ page }) => {
  await page.goto('/library/works/symposium/');

  const authors = page.locator('#work-authors');
  await expect(authors.getByRole('heading', { name: 'Meet the author.' })).toBeVisible();
  await expect(authors.locator('[data-card-variant="author"]')).toHaveCount(1);
  await expect(authors.getByRole('link', { name: 'Plato' })).toHaveAttribute('href', '/philosophers/plato/');
  await expect(authors.locator('.entry-artwork__credit')).toBeVisible();
  await expect(page.locator('#work-related-philosophers')).toHaveCount(0);

  const qualifiedAttribution = page.locator('#work-authors');
  await page.goto('/library/works/bhagavad-gita-song-celestial/');
  await expect(qualifiedAttribution.getByRole('heading', { name: 'Authorship and attribution.' })).toBeVisible();
  await expect(qualifiedAttribution).toContainText('Traditionally attributed to Vyasa');
  await expect(qualifiedAttribution.locator('[data-card-variant="author"]')).toHaveCount(0);

  await page.goto('/library/works/communist-manifesto/');
  await expect(page.locator('#work-authors')).toContainText('Karl Marx and Friedrich Engels');
  await expect(page.locator('#work-authors [data-card-variant="author"]')).toHaveCount(1);

  await page.goto('/library/works/analects/');
  await expect(page.locator('#work-authors').getByText('Attribution', { exact: true })).toBeVisible();
  await expect(page.locator('#work-authors')).toContainText('Traditionally associated with Confucius');
});

test('related concepts and reading recommendations use compact contextual cards', async ({ page }) => {
  await page.goto('/library/works/symposium/');

  const ideas = page.locator('#work-related-ideas');
  await expect(ideas.locator('.related-content-grid')).toHaveCSS('grid-template-columns', /\d+px/);
  await expect(ideas.locator('[data-card-variant="related"]')).toHaveCount(1);
  await expect(ideas.getByText('CONNECTION TO THIS WORK')).toBeVisible();
  await expect(ideas.locator('.idea-directory__central-question')).toBeVisible();
  await expect(ideas.locator('.entry-artwork__credit')).toBeVisible();
  const cardSpacing = await ideas.locator('[data-card-variant="related"]').evaluate((card) => {
    const artwork = card.querySelector('.entry-artwork')!;
    const copy = card.querySelector('.idea-directory__copy')!;
    const footer = card.querySelector('.idea-directory__footer')!;
    const cardBounds = card.getBoundingClientRect();
    const copyBounds = copy.getBoundingClientRect();
    const footerBounds = footer.getBoundingClientRect();
    return {
      cardHeight: cardBounds.height,
      artworkGridRow: getComputedStyle(artwork).gridRow,
      contentToFooterGap: footerBounds.top - copyBounds.bottom,
    };
  });
  expect(cardSpacing.artworkGridRow).toBe('auto');
  expect(cardSpacing.contentToFooterGap).toBeLessThan(48);
  expect(cardSpacing.cardHeight).toBeLessThan(320);

  const reading = page.locator('#work-related-works');
  await expect(reading.locator('[data-card-variant="related"]')).toHaveCount(1);
  await expect(reading.locator('.work-directory__primary')).toBeVisible();
  const layout = await ideas.locator('.related-content-grid').evaluate((element) => {
    const grid = element.getBoundingClientRect();
    const card = element.firstElementChild?.getBoundingClientRect();
    return { gridWidth: grid.width, cardWidth: card?.width ?? 0 };
  });
  expect(layout.cardWidth).toBeGreaterThan(layout.gridWidth * 0.9);
});

test('idea and philosopher profiles use compact variants for related content', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/ideas/nihilism/');
  const relatedIdeas = page.locator('.idea-profile__related-ideas');
  await expect(relatedIdeas.locator('[data-card-variant="related"]')).toHaveCount(2);
  await expect(page.locator('.idea-profile__related-ideas .idea-directory__central-question').first()).toBeVisible();
  const rowAlignment = await relatedIdeas.evaluate((section) => {
    const cards = [...section.querySelectorAll('[data-card-variant="related"]')];
    const cardRects = cards.map((card) => card.getBoundingClientRect());
    const footerRects = cards.map((card) => card.querySelector('.idea-directory__footer')!.getBoundingClientRect());
    return {
      columns: getComputedStyle(section).gridTemplateColumns.split(/\s+/).length,
      heights: cardRects.map((rect) => rect.height),
      footerTops: footerRects.map((rect) => rect.top),
    };
  });
  expect(rowAlignment.columns).toBe(2);
  expect(Math.abs(rowAlignment.heights[0] - rowAlignment.heights[1])).toBeLessThan(1);
  expect(Math.abs(rowAlignment.footerTops[0] - rowAlignment.footerTops[1])).toBeLessThan(1);

  await page.goto('/philosophers/friedrich-nietzsche/');
  await expect(page.locator('.philosopher-profile__works [data-card-variant="related"]')).toHaveCount(2);
  await expect(page.locator('.philosopher-profile__works .work-directory__primary').first()).toBeVisible();
});

test('long contents navigation stays within the viewport and preserves deep links', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/library/works/analects/');
  const aside = page.locator('.philosopher-profile__contents');
  await page.locator('#work-reader-guide').scrollIntoViewIfNeeded();

  const bounds = await aside.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const list = element.querySelector('ol')!;
    const listStyle = getComputedStyle(list);
    return {
      top: rect.top,
      bottom: rect.bottom,
      viewportHeight: window.innerHeight,
      listMaxHeight: listStyle.maxHeight,
      listOverflowY: listStyle.overflowY,
    };
  });
  expect(bounds.top).toBeGreaterThanOrEqual(0);
  expect(bounds.bottom).toBeLessThanOrEqual(bounds.viewportHeight);
  expect(bounds.listMaxHeight).not.toBe('none');
  expect(['auto', 'scroll']).toContain(bounds.listOverflowY);

  const target = aside.getByRole('link', { name: 'Sources and editions' });
  await target.click();
  await expect(page).toHaveURL(/#work-sources$/);
  await expect(target).toHaveAttribute('aria-current', 'location');
  const targetBounds = await target.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const list = element.closest('ol')!.getBoundingClientRect();
    return { linkTop: rect.top, linkBottom: rect.bottom, listTop: list.top, listBottom: list.bottom };
  });
  expect(targetBounds.linkTop).toBeGreaterThanOrEqual(targetBounds.listTop - 1);
  expect(targetBounds.linkBottom).toBeLessThanOrEqual(targetBounds.listBottom + 1);
});

test('mobile contents navigation remains expandable and directory cards retain their existing variants', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/library/works/analects/');
  const contents = page.locator('.philosopher-profile__contents');
  const toggle = contents.getByRole('button', { name: /on this page/i });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(contents.locator('nav')).toBeVisible();

  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/philosophers/');
  await expect(page.locator('.philosopher-directory__card:not([data-card-variant="related"])').first()).toBeVisible();
  await page.goto('/ideas/');
  await expect(page.locator('.idea-directory__card--showcase').first()).toBeVisible();
  await page.goto('/library/');
  await expect(page.locator('.work-directory__card:not([data-card-variant])').first()).toBeVisible();
});

test('all 95 detail routes preserve their article and use no more than two related columns', async ({ page }) => {
  test.setTimeout(120_000);
  const dist = join(process.cwd(), 'dist');
  const detailRoutes = (relative: string) => readdirSync(join(dist, relative), { withFileTypes: true })
    .filter((item) => item.isDirectory() && existsSync(join(dist, relative, item.name, 'index.html')))
    .map((item) => '/' + relative.replaceAll('\\', '/') + '/' + item.name + '/');
  const routes = [
    ...detailRoutes('philosophers'),
    ...detailRoutes('ideas'),
    ...detailRoutes('library/works'),
  ];
  expect(routes).toHaveLength(95);

  await page.setViewportSize({ width: 1366, height: 900 });
  for (const route of routes) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.philosopher-profile__prose')).toBeVisible();
    const gridColumns = await page.locator('.related-content-grid').evaluateAll((grids) => grids.map((grid) =>
      getComputedStyle(grid).gridTemplateColumns.split(/\s+/).filter((track) => Number.parseFloat(track) > 0).length,
    ));
    expect(gridColumns.every((count) => count <= 2), route).toBeTruthy();
    if (route.startsWith('/library/works/')) await expect(page.locator('#work-authors')).toBeAttached();
  }
});

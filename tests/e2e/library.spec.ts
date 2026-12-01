import { expect, test } from '@playwright/test';

const globalSearch = (page: import('@playwright/test').Page) => page.getByRole('dialog', { name: 'What are you seeking?' });
const nietzscheSepUrl = /^https:\/\/plato\.stanford\.edu\/(?:archives\/[^/]+\/)?entries\/nietzsche\/$/;

const periodLabels: Record<string, string> = {
  ancient: 'Ancient',
  'late-antiquity': 'Late Antiquity',
  contemporary: 'Contemporary',
};

async function selectPeriod(page: import('@playwright/test').Page, period: keyof typeof periodLabels) {
  await page.getByRole('button', { name: 'Historical period' }).click();
  await page.getByRole('menuitemradio', { name: periodLabels[period] }).click();
}

async function selectDirectoryOption(page: import('@playwright/test').Page, control: string, option: string) {
  await page.getByRole('button', { name: control }).click();
  await page.getByRole('menuitemradio', { name: option, exact: true }).click();
}

for (const [path, heading] of [
  ['/philosophers/', 'The Philosophers.'],
  ['/ideas/', 'Ideas'],
  ['/library/', 'Library'],
] as const) {
  test('browses the collection at ' + path, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.locator('main a[href^="/"]')).not.toHaveCount(0);
  });
}

test('paginates the philosopher directory and searches existing biographical text', async ({ page }) => {
  await page.goto('/philosophers/');

  await expect(page.getByRole('heading', { level: 1, name: 'The Philosophers.' })).toBeVisible();
  await expect(page.getByText('Explore the minds that shaped the way we think.')).toBeVisible();
  await expect(page.locator('.philosopher-directory__grid > li')).toHaveCount(12);
  await expect(page.getByRole('status')).toContainText('Showing 1–12 of 35 philosophers');

  const search = page.getByRole('searchbox', { name: 'Search philosophers' });
  await search.fill('stoic');
  await expect(page).toHaveURL(/q=stoic/i);
  await expect(page.getByRole('link', { name: 'Explore profile: Epictetus' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore profile: David Hume' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('link', { name: 'Explore profile: Epictetus' })).toBeVisible();

  await search.fill('');
  await selectPeriod(page, 'ancient');
  await expect(page).toHaveURL(/period=ancient/);
  await expect(page.getByRole('link', { name: 'Explore profile: Socrates' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore profile: Avicenna' })).toHaveCount(0);

  await selectPeriod(page, 'late-antiquity');
  await expect(page.getByRole('link', { name: 'Explore profile: Augustine of Hippo' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore profile: Socrates' })).toHaveCount(0);

  await selectPeriod(page, 'contemporary');
  await expect(page.getByRole('link', { name: 'Explore profile: Simone de Beauvoir' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore profile: David Hume' })).toHaveCount(0);
});

test('opens a themed historical period menu and supports keyboard selection', async ({ page }) => {
  await page.goto('/philosophers/');
  const trigger = page.getByRole('button', { name: 'Historical period' });

  await trigger.focus();
  await trigger.press('ArrowDown');
  await expect(page.getByRole('menu')).toBeVisible();
  await expect(page.getByRole('menuitemradio', { name: 'All periods' })).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(trigger).toContainText('Ancient');
  await expect(page).toHaveURL(/period=ancient/);
  await expect(page.getByRole('link', { name: 'Explore profile: Socrates' })).toBeVisible();
});

test('sorts philosopher records and keeps page size and navigation in the URL', async ({ page }) => {
  await page.goto('/philosophers/');
  await selectDirectoryOption(page, 'Sort philosophers', 'Name: A–Z');
  await expect(page.locator('.philosopher-directory__card h2').first()).toHaveText('Al-Ghazali');
  await selectDirectoryOption(page, 'Sort philosophers', 'Chronological: Oldest first');
  await expect(page.locator('.philosopher-directory__card h2').first()).toHaveText('Confucius');
  await selectDirectoryOption(page, 'Sort philosophers', 'Chronological: Newest first');
  await expect(page.locator('.philosopher-directory__card h2').first()).toHaveText('Simone de Beauvoir');
  await selectDirectoryOption(page, 'Sort philosophers', 'Name: A–Z');

  await selectDirectoryOption(page, 'Philosophers per page', '24 per page');
  await expect(page).toHaveURL(/perPage=24/);
  await expect(page.locator('.philosopher-directory__grid > li')).toHaveCount(24);
  await expect(page.getByRole('status')).toContainText('Showing 1–24 of 35 philosophers');

  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByRole('status')).toContainText('Showing 25–35 of 35 philosophers');
  await page.goBack();
  await expect(page.getByRole('status')).toContainText('Showing 1–24 of 35 philosophers');
  await page.goForward();
  await expect(page.getByRole('status')).toContainText('Showing 25–35 of 35 philosophers');

  await page.getByRole('searchbox', { name: 'Search philosophers' }).fill('Epictetus');
  await expect(page).toHaveURL(/q=Epictetus/);
  expect(new URL(page.url()).searchParams.has('page')).toBe(false);
  await expect(page.getByRole('status')).toContainText(/Showing 1–\d+ of \d+ philosophers/);
  await expect(page.getByRole('link', { name: 'Explore profile: Epictetus' })).toBeVisible();
});

test('browses the Library bookshelf, list view, supported filters, and URL pagination', async ({ page }) => {
  await page.goto('/library/');
  await expect(page.getByRole('heading', { level: 1, name: 'The Library.' })).toBeVisible();
  await expect(page.getByText('The written legacy of philosophical thought.')).toBeVisible();
  await expect(page.locator('.work-directory__grid > li')).toHaveCount(12);
  await expect(page.getByRole('status')).toContainText('Showing 1\u201312 of 30 works');

  const search = page.getByRole('searchbox', { name: 'Search works' });
  await search.fill('Jowett');
  await expect(page).toHaveURL(/q=Jowett/i);
  await expect(page.getByRole('link', { name: 'The Republic', exact: true })).toBeVisible();
  await search.fill('');

  await selectDirectoryOption(page, 'Filter by author', 'Plato');
  await expect(page).toHaveURL(/author=Plato/);
  await expect(page.getByRole('link', { name: 'The Republic', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'The Enchiridion', exact: true })).toHaveCount(0);
  await selectDirectoryOption(page, 'Filter by period', 'Ancient');
  await expect(page).toHaveURL(/period=ancient/);

  await selectDirectoryOption(page, 'Filter by author', 'All authors');
  await selectDirectoryOption(page, 'Filter by period', 'All periods');
  await selectDirectoryOption(page, 'Works per page', '24 per page');
  await expect(page.locator('.work-directory__grid > li')).toHaveCount(24);
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByRole('status')).toContainText('Showing 25–30 of 30 works');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await page.getByRole('button', { name: 'Bibliographic list' }).click();
  await expect(page.locator('.work-directory__list > li')).toHaveCount(12);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Bibliographic list' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.work-directory__list > li')).toHaveCount(12);
});

test('opens a work when its bookshelf cover is clicked', async ({ page }) => {
  await page.goto('/library/');
  const card = page.locator('.work-directory__grid > li').first();
  const workHref = await card.locator('.work-directory__primary').getAttribute('href');
  expect(workHref).toBeTruthy();

  await card.locator('.entry-artwork img').click();
  await expect(page).toHaveURL(new URL(workHref!, page.url()).toString());
});

test('a bookshelf work card exposes one keyboard link for its full content', async ({ page }) => {
  await page.goto('/library/');
  const card = page.locator('.work-directory__grid > li').first();
  const destination = await card.locator('.work-directory__primary').getAttribute('href');
  expect(destination).toBeTruthy();
  await expect(card.locator('a[href="' + destination + '"]')).toHaveCount(1);

  await card.locator('a[href="' + destination + '"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new URL(destination!, page.url()).toString());
});

test('the compact bibliographic list makes the cover and details navigable together', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('aporia-library-view', 'list'));
  await page.goto('/library/');
  const card = page.locator('.work-directory__list > li').first();
  const primary = card.locator('.work-directory__primary');
  const destination = await primary.getAttribute('href');
  expect(destination).toBeTruthy();
  await expect(card.locator('a')).toHaveCount(1);
  await card.locator('.work-directory__metadata').click();
  await expect(page).toHaveURL(new URL(destination!, page.url()).toString());
});

test('Ideas directory supports filtering, question search, and shareable pagination', async ({ page }) => {
  await page.goto('/ideas/');
  await expect(page.getByRole('heading', { level: 1, name: 'The Ideas.' })).toBeVisible();
  await expect(page.getByText('Concepts, questions, and the nature of thought.')).toBeVisible();
  await expect(page.locator('.idea-directory__grid > li')).toHaveCount(12);
  await expect(page.locator('.idea-directory__card .entry-artwork--concept').first()).toBeVisible();
  const nihilismCard = page.locator('.idea-directory__item:has(a[href="/ideas/nihilism/"])');
  await expect(nihilismCard.locator('.idea-directory__kind')).toHaveText('Meaning and value');
  await expect(nihilismCard.locator('.idea-directory__central-question')).toHaveText('What happens when inherited values lose their force?');
  await expect(nihilismCard.locator('.idea-directory__summary')).toHaveText('A family of views about value, knowledge, or meaning; its different senses should not be treated as one settled doctrine.');
  await expect(nihilismCard.locator('.entry-artwork__credit')).toBeVisible();
  await expect(nihilismCard.locator('.entry-artwork__credit')).not.toHaveCSS('-webkit-line-clamp', '2');
  await expect(nihilismCard).toHaveCSS('min-height', 'auto');
  await expect(nihilismCard.locator('.idea-directory__summary')).not.toHaveCSS('-webkit-line-clamp', '3');
  const ideaFooter = nihilismCard.locator('.idea-directory__footer');
  await expect(ideaFooter.getByRole('link', { name: 'Explore concept' })).toHaveAttribute('href', '/ideas/nihilism/');
  const footerGeometry = await ideaFooter.evaluate((footer) => {
    const card = footer.closest('.idea-directory__card')!;
    return { footerWidth: footer.getBoundingClientRect().width, cardWidth: card.getBoundingClientRect().width };
  });
  expect(footerGeometry.footerWidth).toBeCloseTo(footerGeometry.cardWidth, 0);

  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page).toHaveURL(/page=2/);
  const category = page.getByRole('button', { name: 'Category' });
  await category.click();
  const menu = page.getByRole('menu');
  await expect(menu.getByRole('menuitemradio', { name: /^All categories(?: \(\d+\))?$/ })).toBeVisible();
  const meaningAndValue = menu.getByRole('menuitemradio', { name: /^Meaning and value \(\d+\)$/ });
  await expect(meaningAndValue).toBeVisible();
  const categoryCount = Number((await meaningAndValue.innerText()).match(/\((\d+)\)$/)?.[1]);
  expect(categoryCount).toBeGreaterThan(0);
  await meaningAndValue.click();
  await expect.poll(() => new URL(page.url()).searchParams.get('category')).toBe('Meaning and value');
  expect(new URL(page.url()).searchParams.has('page')).toBe(false);
  await expect(page.getByRole('status')).toContainText('of ' + categoryCount + ' ideas');
  await expect(page.getByRole('link', { name: 'Nihilism', exact: true })).toBeVisible();
  await page.reload();
  await expect(category).toContainText('Meaning and value');

  const search = page.getByRole('searchbox', { name: 'Search ideas' });
  await search.fill('What happens when inherited values lose their force?');
  await expect(page.getByRole('link', { name: 'Nihilism', exact: true })).toBeVisible();
  await expect(page.locator('.idea-directory__grid > li')).toHaveCount(1);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.idea-directory__grid > li')).toHaveCount(12);
  await expect(page.getByRole('status')).toContainText('Showing 1\u201312 of 30 ideas');

  await page.goto('/ideas/?category=not-a-category');
  await expect(page.getByRole('status')).toContainText('Showing 1\u201312 of 30 ideas');
  await expect(page.getByRole('button', { name: 'Category' })).toContainText('All categories');

  await page.goto('/ideas/');
  const directorySearch = page.getByRole('searchbox', { name: 'Search ideas' });
  await directorySearch.fill('仁');
  await expect(page).toHaveURL(/q=%E4%BB%81/);
  await expect(page.getByRole('link', { name: 'Ren (仁)', exact: true })).toBeVisible();
  await directorySearch.fill('');
  await selectDirectoryOption(page, 'Sort ideas', 'Name: A–Z');
  await expect(page.getByRole('link', { name: 'Absurdism', exact: true })).toBeVisible();
  await selectDirectoryOption(page, 'Sort ideas', 'Curated order');
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByRole('status')).toContainText('Showing 13\u201324 of 30 ideas');
  await page.goBack();
  await expect(page.getByRole('status')).toContainText('Showing 1\u201312 of 30 ideas');
});

test('Ideas cards remain compact and responsive', async ({ page }, testInfo) => {
  for (const [width, height, expectedColumns, artworkWidth] of [
    [1440, 900, 3, 112],
    [1024, 900, 2, 112],
    [390, 844, 1, 88],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/ideas/');
    await selectDirectoryOption(page, 'Ideas per page', '48 per page');

    const grid = page.locator('.idea-directory__grid');
    await expect(grid.locator('> li')).toHaveCount(30);
    await expect(grid).toHaveCSS('align-items', 'stretch');
    const images = grid.locator('img');
    await images.evaluateAll((elements) => elements.forEach((element) => { (element as HTMLImageElement).loading = 'eager'; }));
    await expect.poll(() => images.evaluateAll((elements) =>
      elements.every((element) => (element as HTMLImageElement).naturalWidth > 0),
    )).toBe(true);
    const columns = await grid.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    expect(columns, `grid columns at ${width}px`).toBe(expectedColumns);

    const dimensions = await page.evaluate(() => ({ document: document.documentElement.scrollWidth, viewport: innerWidth }));
    expect(dimensions.document, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);

    const firstCard = page.locator('.idea-directory__item--showcase').first();
    await expect(firstCard).toHaveCSS('min-height', 'auto');
    await expect(firstCard.locator('.idea-directory__showcase-main > .entry-artwork')).toHaveCSS('width', `${artworkWidth}px`);
    const contentStates = await grid.locator('.idea-directory__item--showcase').evaluateAll((items) =>
      items.map((item) => {
        const summary = item.querySelector('.idea-directory__summary')!;
        const artwork = item.querySelector('.idea-directory__showcase-main > .entry-artwork')!;
        return {
          minHeight: getComputedStyle(item).minHeight,
          summaryLineClamp: getComputedStyle(summary).getPropertyValue('-webkit-line-clamp'),
          summaryHeight: summary.clientHeight,
          summaryScrollHeight: summary.scrollHeight,
          artworkGridRowEnd: getComputedStyle(artwork).gridRowEnd,
        };
      }),
    );
    expect(contentStates).toHaveLength(30);
    expect(contentStates.every((state) => state.minHeight === '0px' || state.minHeight === 'auto')).toBe(true);
    expect(contentStates.every((state) => state.summaryLineClamp === 'none')).toBe(true);
    expect(contentStates.every((state) => state.summaryScrollHeight <= state.summaryHeight)).toBe(true);
    expect(contentStates.every((state) => state.artworkGridRowEnd === 'auto')).toBe(true);

    const credit = firstCard.locator('.entry-artwork__credit');
    await expect(credit).toContainText('Original conceptual artwork by Aporia.');
    const creditStates = await page.locator('.idea-directory__item--showcase .entry-artwork__credit').evaluateAll((elements) =>
      elements.map((element) => ({
        display: getComputedStyle(element).display,
        lineClamp: getComputedStyle(element).getPropertyValue('-webkit-line-clamp'),
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
      })),
    );
    expect(creditStates).toHaveLength(30);
    expect(creditStates.every((state) => state.display === 'block')).toBe(true);
    expect(creditStates.every((state) => state.lineClamp === 'none')).toBe(true);
    expect(creditStates.every((state) => state.scrollHeight <= state.clientHeight)).toBe(true);

    const footer = firstCard.locator('.idea-directory__footer');
    await expect(footer).toHaveCSS('padding-bottom', '16px');
    const footerGeometry = await footer.evaluate((element) => {
      const card = element.closest('.idea-directory__card')!;
      return { footer: element.getBoundingClientRect(), card: card.getBoundingClientRect() };
    });
    expect(Math.abs(footerGeometry.footer.left - footerGeometry.card.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(footerGeometry.footer.width - footerGeometry.card.width)).toBeLessThanOrEqual(1);

    const layout = await grid.evaluate((element) => {
      const gridStyle = getComputedStyle(element);
      const cards = Array.from(element.querySelectorAll<HTMLElement>('.idea-directory__item--showcase'));
      const rows = new Map<number, Array<Record<string, number | string>>>();
      for (const item of cards) {
        const itemRect = item.getBoundingClientRect();
        const card = item.querySelector<HTMLElement>('.idea-directory__card--showcase')!;
        const main = item.querySelector<HTMLElement>('.idea-directory__showcase-main')!;
        const footer = item.querySelector<HTMLElement>('.idea-directory__footer')!;
        const rule = footer.querySelector<HTMLElement>('.idea-directory__rule')!;
        const action = footer.querySelector<HTMLElement>('.idea-directory__explore')!;
        const cardRect = card.getBoundingClientRect();
        const mainRect = main.getBoundingClientRect();
        const artwork = main.querySelector<HTMLElement>('.entry-artwork')!;
        const copy = main.querySelector<HTMLElement>('.idea-directory__showcase-copy')!;
        const ruleRect = rule.getBoundingClientRect();
        const actionRect = action.getBoundingClientRect();
        const row = rows.get(Math.round(itemRect.top)) ?? [];
        row.push({
          itemHeight: itemRect.height,
          cardHeight: cardRect.height,
          mainHeight: mainRect.height,
          artworkHeight: artwork.getBoundingClientRect().height,
          copyHeight: copy.getBoundingClientRect().height,
          artworkGridRowEnd: getComputedStyle(artwork).gridRowEnd,
          cardBottom: cardRect.bottom,
          mainBottom: mainRect.bottom,
          separatorTop: ruleRect.top,
          actionTop: actionRect.top,
          actionBottom: actionRect.bottom,
        });
        rows.set(Math.round(itemRect.top), row);
      }
      const rowMeasurements = Array.from(rows.values()).map((row) => {
        const max = (key: string) => Math.max(...row.map((card) => Number(card[key])));
        const min = (key: string) => Math.min(...row.map((card) => Number(card[key])));
        const tallestContent = row.reduce((tallest, card) => Number(card.mainBottom) > Number(tallest.mainBottom) ? card : tallest);
        return {
          itemHeightSpread: max('itemHeight') - min('itemHeight'),
          cardHeightSpread: max('cardHeight') - min('cardHeight'),
          cardBottomSpread: max('cardBottom') - min('cardBottom'),
          separatorSpread: max('separatorTop') - min('separatorTop'),
          actionTopSpread: max('actionTop') - min('actionTop'),
          actionBottomSpread: max('actionBottom') - min('actionBottom'),
          mainContentHeightDelta: Math.max(...row.map((card) => Math.abs(
            Number(card.mainHeight) - Math.max(Number(card.artworkHeight), Number(card.copyHeight)),
          ))),
          artworkGridRowEnds: row.map((card) => card.artworkGridRowEnd),
          tallestContentGap: Number(tallestContent.separatorTop) - Number(tallestContent.mainBottom),
          rowCardHeight: max('cardHeight'),
        };
      });
      return {
        columns: gridStyle.gridTemplateColumns,
        alignItems: gridStyle.alignItems,
        autoRows: gridStyle.gridAutoRows,
        rowGap: gridStyle.rowGap,
        rowMeasurements,
        cardHeightRange: [
          Math.min(...cards.map((item) => item.getBoundingClientRect().height)),
          Math.max(...cards.map((item) => item.getBoundingClientRect().height)),
        ],
        rowHeightRange: [
          Math.min(...rowMeasurements.map((row) => row.rowCardHeight)),
          Math.max(...rowMeasurements.map((row) => row.rowCardHeight)),
        ],
      };
    });
    if (expectedColumns === 3) {
      console.log(`Verified Ideas card geometry: ${JSON.stringify({ viewport: `${width}x${height}`, columns: expectedColumns, cardHeightRange: layout.cardHeightRange, rowHeightRange: layout.rowHeightRange })}`);
    }
    expect(layout.autoRows, `grid tracks should follow content at ${width}px`).toBe('auto');
    if (expectedColumns === 3) {
      await grid.screenshot({ path: testInfo.outputPath('ideas-directory-grid-after-1440px.png') });
    } else {
      await grid.screenshot({ path: testInfo.outputPath(`ideas-directory-grid-${width}px.png`) });
    }
    for (const [rowIndex, row] of layout.rowMeasurements.entries()) {
      expect(row.itemHeightSpread, `card heights in row ${rowIndex + 1} at ${width}px`).toBeLessThanOrEqual(1);
      expect(row.cardBottomSpread, `card bottom borders in row ${rowIndex + 1} at ${width}px`).toBeLessThanOrEqual(1);
      expect(row.separatorSpread, `footer separators in row ${rowIndex + 1} at ${width}px`).toBeLessThanOrEqual(1);
      expect(row.actionTopSpread, `footer actions in row ${rowIndex + 1} at ${width}px`).toBeLessThanOrEqual(1);
      expect(row.actionBottomSpread, `footer action bottoms in row ${rowIndex + 1} at ${width}px`).toBeLessThanOrEqual(1);
      expect(row.mainContentHeightDelta, `showcase content sizing in row ${rowIndex + 1} at ${width}px`).toBeLessThanOrEqual(1);
      expect(row.artworkGridRowEnds, `artwork stays in a single showcase row at ${width}px`).toEqual(row.artworkGridRowEnds.map(() => 'auto'));
      expect(row.tallestContentGap, `tallest-card content-to-footer gap in row ${rowIndex + 1} at ${width}px`).toBeGreaterThanOrEqual(15);
      expect(row.tallestContentGap, `tallest-card content-to-footer gap in row ${rowIndex + 1} at ${width}px`).toBeLessThanOrEqual(21);
    }
    if (expectedColumns === 3) {
      const heights = layout.rowMeasurements.map((row) => Math.round(row.rowCardHeight));
      expect(new Set(heights).size, 'natural row heights should vary with row content').toBeGreaterThan(1);
      expect(layout.cardHeightRange[0], 'shorter cards should fit the compact height reference').toBeGreaterThanOrEqual(250);
      expect(layout.cardHeightRange[0], 'shorter cards should fit the compact height reference').toBeLessThanOrEqual(290);
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/ideas/');
  const firstIdea = page.locator('.idea-directory__card--showcase').first();
  const exploreLink = firstIdea.locator('.idea-directory__explore');
  await page.keyboard.press('Tab');
  await exploreLink.focus();
  await expect(exploreLink).toHaveCSS('outline-style', 'solid');
  const showcaseImage = firstIdea.locator('.idea-directory__showcase-main > .entry-artwork img');
  await showcaseImage.hover();
  await expect.poll(() => showcaseImage.evaluate((image) => getComputedStyle(image).transform)).not.toBe('none');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await showcaseImage.hover();
  const reducedMotionDuration = await showcaseImage.evaluate((image) => parseFloat(getComputedStyle(image).transitionDuration));
  expect(reducedMotionDuration).toBeLessThanOrEqual(0.00001);
  await expect(showcaseImage).toHaveCSS('transform', 'none');
});

test('shows a labeled fallback when directory artwork cannot load', async ({ page }) => {
  await page.route('**/images/ideas/eudaimonia.svg', (route) => route.abort());
  await page.goto('/ideas/');
  await expect(page.getByRole('img', { name: 'Artwork unavailable: A winding path rises toward a small sun, a visual metaphor for flourishing across a life.' })).toBeVisible();
});

test('renders the first philosopher results and credits without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const [path, heading, selector] of [
    ['/philosophers/', 'The Philosophers.', '.philosopher-directory__grid > li'],
    ['/ideas/', 'The Ideas.', '.idea-directory__grid > li'],
    ['/library/', 'The Library.', '.work-directory__grid > li'],
  ] as const) {
    await page.goto('http://127.0.0.1:' + (process.env.APORIA_TEST_PORT ?? '4174') + path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.locator(selector)).toHaveCount(12);
    await expect(page.locator(selector + ' .entry-artwork__credit').first()).toBeVisible();
  }
  await context.close();
});

test('shows a useful empty state and clears directory criteria', async ({ page }) => {
  await page.goto('/philosophers/');
  await page.getByRole('searchbox', { name: 'Search philosophers' }).fill('no such philosopher');
  await expect(page.getByText('No philosophers found.', { exact: true })).toBeVisible();
  await expect(page.getByText('Try adjusting your search or clearing the selected filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.philosopher-directory__grid > li')).toHaveCount(12);
});

test('keeps the portrait grid responsive and shows a placeholder when artwork fails', async ({ page }) => {
  for (const [width, expectedColumns] of [[1440, 4], [1024, 3], [768, 2], [390, 2], [320, 1]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/philosophers/');
    const columns = await page.locator('.philosopher-directory__grid').evaluate((grid) =>
      getComputedStyle(grid).gridTemplateColumns.split(' ').length,
    );
    expect(columns).toBe(expectedColumns);
    const widthState = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(widthState.document).toBeLessThanOrEqual(widthState.viewport);
  }

  await page.goto('/philosophers/');
  await page.locator('.philosopher-directory__grid .entry-artwork img').first()
    .evaluate((image) => image.dispatchEvent(new Event('error')));
  await expect(page.getByRole('img', { name: /Portrait unavailable for/ }).first()).toBeVisible();
  await expect(page.locator('.philosopher-directory__grid .entry-artwork__credit a')).toHaveCount(24);
});

test('loads a sourced philosopher profile directly and after refresh', async ({ page }) => {
  const response = await page.goto('/philosophers/friedrich-nietzsche/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Friedrich Nietzsche' })).toBeVisible();
  await expect(page.locator('.philosopher-profile__sources a[href*="/entries/nietzsche/"]').first()).toHaveAttribute(
    'href', nietzscheSepUrl,
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Friedrich Nietzsche' })).toBeVisible();
});

test('renders the editorial philosopher profile with its real sections, sources, and credited portrait', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/philosophers/friedrich-nietzsche/');

  await expect(page.locator('.philosopher-profile')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Friedrich Nietzsche' })).toBeVisible();
  await expect(page.getByText('1844–1900', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Read the biography' })).toHaveAttribute('href', '#profile-article');
  expect(await page.getByRole('navigation', { name: 'On this page' }).getByRole('link').count()).toBeGreaterThan(10);
  await expect(page.getByRole('heading', { name: 'Sources and further reading' })).toBeVisible();
  await expect(page.locator('.philosopher-profile__sources a[href*="/entries/nietzsche/"]').first()).toHaveAttribute(
    'href', nietzscheSepUrl,
  );
  await expect(page.locator('.philosopher-profile__portrait .entry-artwork__credit')).toContainText('View source');
  expect(pageErrors).toEqual([]);
});

test('keeps philosopher sections linked and reveals the compact contents control on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/philosophers/socrates/');

  await page.getByRole('button', { name: 'On this page' }).click();
  const contents = page.getByRole('navigation', { name: 'On this page' });
  await expect(contents).toBeVisible();
  const sectionLink = contents.getByRole('link', { name: 'The examined life and the care of the soul' });
  await sectionLink.click();
  await expect(page).toHaveURL(/#profile-section-the-examined-life-and-the-care-of-the-soul/);
  await expect(page.locator('#profile-section-the-examined-life-and-the-care-of-the-soul')).toBeInViewport();
  await expect(page.getByRole('progressbar', { name: 'Reading progress' })).toBeAttached();
  await expect(sectionLink).toHaveAttribute('aria-current', 'location');
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect.poll(async () => Number(await page.getByRole('progressbar', { name: 'Reading progress' }).getAttribute('aria-valuenow'))).toBeGreaterThan(0);

  const widthState = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(widthState.document).toBeLessThanOrEqual(widthState.viewport);
});

test('keeps the sticky contents below the adaptive navbar when it reappears', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/philosophers/friedrich-nietzsche/');
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 500); });
  const header = page.locator('.compact-header');
  await expect(header).toHaveAttribute('data-visible', 'true');
  await page.evaluate(() => window.scrollBy(0, 180));
  await expect(header).toHaveAttribute('data-visible', 'false');
  await page.evaluate(() => window.scrollBy(0, -100));
  await expect(header).toHaveAttribute('data-visible', 'true');

  const contents = await page.locator('.philosopher-profile__contents').boundingBox();
  const compactHeader = await header.boundingBox();
  expect(contents).not.toBeNull();
  expect(compactHeader).not.toBeNull();
  expect(contents!.y).toBeGreaterThanOrEqual(compactHeader!.y + compactHeader!.height);
});

test('preserves the philosopher portrait fallback on a detail page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/philosophers/friedrich-nietzsche/');
  const portrait = page.locator('.philosopher-profile__portrait img');
  if (await portrait.count()) {
    await portrait.evaluate((image) => image.dispatchEvent(new Event('error')));
  }

  await expect(page.getByRole('img', { name: /Artwork unavailable:/ })).toBeVisible();
  await expect(page.locator('.philosopher-profile__portrait .entry-artwork__credit')).toContainText('View source');
  const fallback = page.locator('.philosopher-profile__portrait .entry-artwork__placeholder');
  const bounds = await fallback.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.height / bounds!.width).toBeCloseTo(1.25, 1);
});

test('uses the shared profile for different philosophers and avoids mobile overflow', async ({ page }) => {
  for (const [slug, name] of [
    ['augustine-of-hippo', 'Augustine of Hippo'],
    ['confucius', 'Confucius'],
    ['avicenna', 'Avicenna (Ibn Sina)'],
  ] as const) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/philosophers/' + slug + '/');
    await expect(page.locator('.philosopher-profile')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to philosophers' })).toHaveAttribute('href', '/philosophers/');
    const widthState = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(widthState.document).toBeLessThanOrEqual(widthState.viewport);
  }

  await page.goto('/philosophers/avicenna/');
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.getByRole('heading', { level: 1, name: 'Avicenna (Ibn Sina)', exact: true })).toBeVisible();
    const widthState = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(widthState.document).toBeLessThanOrEqual(widthState.viewport);
  }
});

test('disables profile entrance and smooth-scroll motion when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/philosophers/friedrich-nietzsche/');
  await expect(page.getByRole('heading', { level: 1, name: 'Friedrich Nietzsche' })).toBeVisible();
  await expect(page.locator('.philosopher-profile__portrait')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
});

test('keeps philosopher biography and sources available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto('http://127.0.0.1:' + (process.env.APORIA_TEST_PORT ?? '4174') + '/philosophers/friedrich-nietzsche/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Friedrich Nietzsche' })).toBeVisible();
  const biography = page.locator('#profile-article');
  await expect(biography).toBeVisible();
  await expect(biography).toContainText(/\S/);
  await expect(page.locator('.philosopher-profile__sources a[href*="/entries/nietzsche/"]').first()).toHaveAttribute(
    'href', nietzscheSepUrl,
  );
  await context.close();
});

test('shows source context on an idea entry', async ({ page }) => {
  await page.goto('/ideas/nihilism/');
  await expect(page.getByRole('heading', { level: 1, name: 'Nihilism' })).toBeVisible();
  await expect(page.locator('.idea-profile__sources a[href="https://iep.utm.edu/nihilism/"]')).toHaveAttribute(
    'href',
    'https://iep.utm.edu/nihilism/',
  );
});

test('shows edition, rights caveat, and legal external reading link for a work', async ({ page }) => {
  await page.goto('/library/works/thus-spoke-zarathustra/');
  await expect(page.getByRole('heading', { level: 1, name: 'Thus Spoke Zarathustra' })).toBeVisible();
  await expect(page.getByText('Thomas Common', { exact: true })).toBeVisible();
  await expect(page.getByText(/reuse terms vary by country/i)).toBeVisible();
  await expect(page.getByRole('link', { name: /read.*project gutenberg/i })).toHaveAttribute(
    'href',
    'https://www.gutenberg.org/ebooks/1998',
  );
});

test('searches the catalog case-insensitively and trims surrounding whitespace', async ({ page }) => {
  await page.goto('/search/');
  const search = globalSearch(page);
  await search.getByRole('searchbox', { name: 'Search philosophers, ideas, and works' }).fill('  bAsEl  ');

  await expect(search.getByRole('link', { name: 'Friedrich Nietzsche', exact: true })).toBeVisible();
  await expect(search.getByRole('link', { name: 'Nihilism', exact: true })).toHaveCount(0);
});

test('searches within an entry introduction', async ({ page }) => {
  await page.goto('/search/');
  const search = globalSearch(page);
  await search.getByRole('searchbox', { name: 'Search philosophers, ideas, and works' }).fill('interpretation shapes knowledge');

  await expect(search.getByRole('link', { name: 'Friedrich Nietzsche', exact: true })).toBeVisible();
  await expect(search.getByRole('link', { name: 'Nihilism', exact: true })).toHaveCount(0);
});
test('filters catalog results by entry type', async ({ page }) => {
  await page.goto('/search/');
  const search = globalSearch(page);
  await search.getByRole('searchbox', { name: 'Search philosophers, ideas, and works' }).fill('Confucius');
  await search.getByRole('button', { name: 'Works' }).click();

  await expect(search.getByRole('link', { name: 'The Analects', exact: true })).toBeVisible();
  await expect(search.getByRole('region', { name: 'Philosophers' })).toHaveCount(0);
});

test('shows a clear empty state when a search has no matches', async ({ page }) => {
  await page.goto('/search/');
  const search = globalSearch(page);
  await search.getByRole('searchbox', { name: 'Search philosophers, ideas, and works' }).fill('no such entry');

  await expect(search.getByRole('status')).toContainText('0 matching entries');
  await expect(search.getByText('No matching entries.')).toBeVisible();
});

test('keeps detail prose readable with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto('http://127.0.0.1:' + (process.env.APORIA_TEST_PORT ?? '4174') + '/ideas/nihilism/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Nihilism' })).toBeVisible();
  await expect(page.locator('main p').first()).toBeVisible();
  await context.close();
});

test('serves only the current browser bundle', async ({ request }) => {
  const currentBundle = await request.get('/assets/library.js');
  const staleBundle = await request.get('/assets/homepage.js');

  expect(currentBundle.status()).toBe(200);
  expect(staleBundle.status()).toBe(404);
});
test('serves unknown paths as a helpful HTTP 404', async ({ page }) => {
  const response = await page.goto('/not-a-library-entry/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /page not found/i })).toBeVisible();
});

for (const [path, titles] of [
  ['/philosophers/', ['Friedrich Nietzsche', 'Confucius']],
  ['/ideas/', ['Nihilism', 'Ren (仁)']],
  ['/library/', ['Thus Spoke Zarathustra', 'The Analects']],
] as const) {
  test('Phase 2: shows Confucius, Ren, and Analects on the shelf at ' + path, async ({ page }) => {
    await page.goto(path);
    if (path === '/philosophers/') {
      await selectDirectoryOption(page, 'Philosophers per page', '48 per page');
    }
    for (const title of titles) {
      const linkName = path === '/philosophers/' ? `Explore profile: ${title}` : title;
      await expect(page.getByRole('main').getByRole('link', { name: linkName, exact: true })).toBeVisible();
    }
  });
}

test('Phase 2: loads Confucius, Ren, and Analects directly and after refresh', async ({ page }) => {
  for (const [path, heading] of [
    ['/philosophers/confucius/', 'Confucius'],
    ['/ideas/ren/', 'Ren (仁)'],
    ['/library/works/analects/', 'The Analects'],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    const refreshed = await page.reload();
    expect(refreshed?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
});

test('Phase 2: shows traditional dates and a scholarly source for Confucius', async ({ page }) => {
  await page.goto('/philosophers/confucius/');
  await expect(page.getByText('trad. 551–479 BCE', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Stanford Encyclopedia of Philosophy: Confucius', exact: true }),
  ).toHaveAttribute('href', 'https://plato.stanford.edu/entries/confucius/');
});

test('Phase 2: explains Ren as contextual and links its scholarly source', async ({ page }) => {
  await page.goto('/ideas/ren/');
  await expect(page.getByRole('heading', { level: 1, name: 'Ren (仁)' })).toBeVisible();
  await expect(page.locator('.idea-profile__summary')).toContainText(/often rendered as benevolence/i);
  await expect(page.locator('.idea-profile__prose')).toContainText(
    /(?:depends on judgment rather than mechanical repetition|expression depends on context)/i,
  );
  await expect(
    page.getByRole('link', { name: 'Stanford Encyclopedia of Philosophy: Confucius', exact: true }),
  ).toHaveAttribute('href', 'https://plato.stanford.edu/entries/confucius/');
});

test('Phase 2: shows Analects metadata, rights caveat, sources, and Legge reading link', async ({ page }) => {
  await page.goto('/library/works/analects/');
  await expect(page.getByText('Lunyu (論語)', { exact: true })).toBeVisible();
  await expect(page.getByText(/Compiled over time; textual fixing by the 2nd century BCE/i)).toBeVisible();
  await expect(page.getByText(/formed through a history of compilation and interpretation/i)).toBeVisible();
  await expect(page.getByText('Attribution', { exact: true })).toBeVisible();
  await expect(page.locator('#work-authors').getByText('Traditionally associated with Confucius', { exact: true })).toBeVisible();
  await expect(page.getByText('Author', { exact: true })).toHaveCount(0);
  await expect(page.locator('#work-authors').getByRole('link', { name: 'Confucius', exact: true })).toBeVisible();
  await expect(page.getByText('James Legge', { exact: true })).toBeVisible();
  await expect(page.getByText(/public domain in the U\.S\..*jurisdiction/i)).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Read James Legge’s English translation at Project Gutenberg', exact: true }),
  ).toHaveAttribute('href', 'https://www.gutenberg.org/ebooks/3330');
  await expect(
    page.locator('#work-sources').getByRole('link', { name: /Stanford Encyclopedia of Philosophy: Confucius/ }),
  ).toHaveAttribute('href', 'https://plato.stanford.edu/entries/confucius/');
  await expect(
    page.locator('#work-sources').getByRole('link', { name: /Confucius, The Analects, James Legge translation/ }),
  ).toHaveAttribute('href', 'https://www.gutenberg.org/ebooks/3330');
});

test('Phase 2: searches Ren and filters Confucius matches by content type', async ({ page }) => {
  await page.goto('/search/');
  const search = page.getByRole('dialog', { name: 'What are you seeking?' });
  const query = search.getByRole('searchbox', { name: 'Search philosophers, ideas, and works' });
  await query.fill('ren');
  await expect(search.getByRole('link', { name: /^Ren \(/ })).toBeVisible();

  await query.fill('Confucius');
  await search.getByRole('button', { name: 'Works' }).click();
  await expect(search.getByRole('link', { name: 'The Analects', exact: true })).toBeVisible();
  await expect(search.getByRole('region', { name: 'Philosophers' })).toHaveCount(0);
});

test('Phase 2: keeps Analects prose readable with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto('http://127.0.0.1:' + (process.env.APORIA_TEST_PORT ?? '4174') + '/library/works/analects/');

  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'The Analects' })).toBeVisible();
  await expect(page.locator('main p').first()).toBeVisible();
  await context.close();
});

for (const [path, expected] of [
  ['/philosophers/', 'Socrates'],
  ['/ideas/', 'Dependent Origination'],
  ['/library/', 'A Vindication of the Rights of Woman'],
] as const) {
  test('Phase 3: expands each shelf to at least 30 fully generated entries at ' + path, async ({ page }) => {
    await page.goto(path);
    const pageSizeLabel = path === '/philosophers/' ? 'Philosophers per page' : path === '/ideas/' ? 'Ideas per page' : 'Works per page';
    await selectDirectoryOption(page, pageSizeLabel, '48 per page');
    const links = path === '/philosophers/'
      ? page.locator('.philosopher-directory__profile-link[href]')
      : path === '/ideas/'
        ? page.locator('.idea-directory__profile-link[href]')
        : page.locator('.work-directory__primary[href]');
    const hrefs = await links.evaluateAll((elements) => elements.map((element) => (element as HTMLAnchorElement).getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThanOrEqual(30);
    const linkName = path === '/philosophers/' ? `Explore profile: ${expected}` : expected;
    await expect(page.getByRole('link', { name: linkName, exact: true })).toBeVisible();

    const responses = await Promise.all(hrefs.map((href) => page.request.get(href)));
    expect(responses.map((response) => response.status()).filter((status) => status !== 200)).toEqual([]);
  });
}

test('Phase 3: loads newly added philosopher, idea, and work routes directly and after refresh', async ({ page }) => {
  for (const [path, heading] of [
    ['/philosophers/socrates/', 'Socrates'],
    ['/ideas/dependent-origination/', 'Dependent Origination'],
    ['/library/works/a-vindication-of-the-rights-of-woman/', 'A Vindication of the Rights of Woman'],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    expect((await page.reload())?.status()).toBe(200);
  }
});

test('Phase 3: searches for a late-added idea', async ({ page }) => {
  await page.goto('/search/');
  const search = page.getByRole('dialog', { name: 'What are you seeking?' });
  await search.getByRole('searchbox', { name: 'Search philosophers, ideas, and works' }).fill('dependent origination');
  await expect(search.getByRole('link', { name: 'Dependent Origination', exact: true })).toBeVisible();
});
test('prioritizes an explicitly attributed work in the philosopher reading room', async ({ page }) => {
  await page.goto('/philosophers/socrates/');
  const related = page.locator('.philosopher-profile__works');
  await expect(related.locator('a').first()).toHaveAttribute('href', '/library/works/apology/');
  await expect(related.locator('a[href="/library/works/apology/"]')).toHaveCount(1);
});

test('opens the Library filtered to a philosopher when the author filter supports it', async ({ page }) => {
  await page.goto('/philosophers/friedrich-nietzsche/');
  await page.getByRole('link', { name: 'View all works by Friedrich Nietzsche' }).click();
  await expect(page).toHaveURL(/\/library\/\?author=Friedrich(%20|\+)Nietzsche/);
  await expect(page.getByRole('button', { name: 'Filter by author' })).toContainText('Friedrich Nietzsche');
  await expect(page.getByRole('status')).toContainText('works');
});
test('uses current encyclopedia pages for feminist philosophy and the Buddhist no-self idea', async ({ page }) => {
  await page.goto('/ideas/feminist-philosophy/');
  await expect(
    page.getByRole('link', { name: 'Stanford Encyclopedia of Philosophy: Feminist Philosophy', exact: true }),
  ).toHaveAttribute('href', 'https://plato.stanford.edu/entries/feminist-philosophy/');

  await page.goto('/ideas/anatta-no-self/');
  await expect(
    page.getByRole('link', { name: 'Stanford Encyclopedia of Philosophy: Buddha', exact: true }),
  ).toHaveAttribute('href', 'https://plato.stanford.edu/entries/buddha/');
});

test('shows distinct sourced CDN portraits and original artwork across both collections', async ({ page }) => {
  const imageResponse = (route: import('@playwright/test').Route) => route.fulfill({
    status: 200,
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1" />',
  });
  await page.route('**/thumb.wikimedia.org/**', imageResponse);
  await page.route('**/upload.wikimedia.org/**', imageResponse);

  for (const [path, selector, count] of [
    ['/philosophers/', '.entry-artwork--portrait', 35],
    ['/ideas/', '.entry-artwork--concept', 30],
  ] as const) {
    await page.goto(path);
    await selectDirectoryOption(page, path === '/philosophers/' ? 'Philosophers per page' : 'Ideas per page', '48 per page');
    const artwork = page.locator('.collection-page ' + selector);
    await expect(artwork).toHaveCount(count);
    const rows = await artwork.evaluateAll((figures) => figures.map((figure) => {
      const image = figure.querySelector('img');
      const credit = figure.querySelector('figcaption');
      return {
        src: image?.getAttribute('src') ?? '',
        alt: image?.getAttribute('alt') ?? '',
        credit: credit?.textContent?.trim() ?? '',
        sourceHref: credit?.querySelector('a[href*="commons.wikimedia.org/wiki/File:"]')?.getAttribute('href') ?? '',
        licenseHref: credit?.querySelector('.entry-artwork__license')?.getAttribute('href') ?? '',
      };
    }));

    expect(rows.every((row) => row.alt.length > 0 && row.credit.length > 0)).toBe(true);
    expect(new Set(rows.map((row) => row.src)).size).toBe(count);
    if (path === '/philosophers/') {
      expect(rows.every((row) => /^https:\/\/(thumb|upload)\.wikimedia\.org\//.test(row.src))).toBe(true);
      expect(rows.every((row) => row.sourceHref.startsWith('https://commons.wikimedia.org/wiki/File:'))).toBe(true);
      expect(rows.every((row) => row.licenseHref.startsWith('https://'))).toBe(true);
    } else {
      expect(rows.every((row) => row.src.startsWith('/images/ideas/'))).toBe(true);
      expect(rows.every((row) => row.credit.includes('Original conceptual artwork by Aporia.'))).toBe(true);
    }
  }
});

test('shows image and attribution on philosopher and idea reading pages', async ({ page }) => {
  for (const [path, kind, selector, source] of [
    ['/philosophers/socrates/', 'portrait', '.philosopher-profile__portrait .entry-artwork', /^https:\/\/(thumb|upload)\.wikimedia\.org\//],
    ['/ideas/nihilism/', 'concept', '.idea-profile__artwork .entry-artwork', '/images/ideas/nihilism.svg'],
  ] as const) {
    await page.goto(path);
    const artwork = page.locator(selector);
    await expect(artwork).toHaveClass(new RegExp('entry-artwork--' + kind));
    await expect(artwork.locator('figcaption')).toBeVisible();
    const image = artwork.locator('img');
    if (await image.count()) {
      await expect(image).toHaveAttribute('alt', /.+/);
      await expect(image).toHaveAttribute('src', source);
    } else {
      await expect(artwork.locator('.entry-artwork__placeholder')).toBeVisible();
    }
  }
});

test('shows original cover artwork for every library work and on work detail pages', async ({ page }) => {
  await page.goto('/library/');
  await selectDirectoryOption(page, 'Works per page', '48 per page');
  const covers = page.locator('.collection-page .entry-artwork--cover');
  await expect(covers).toHaveCount(30);
  await covers.locator('img').evaluateAll((images) => images.forEach((image) => {
    (image as HTMLImageElement).loading = 'eager';
  }));
  await expect.poll(() => covers.locator('img').evaluateAll((images) =>
    images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
  )).toBe(true);
  const coverRows = await covers.evaluateAll((figures) => figures.map((figure) => ({
    src: figure.querySelector('img')?.getAttribute('src') ?? '',
    alt: figure.querySelector('img')?.getAttribute('alt') ?? '',
    credit: figure.querySelector('figcaption')?.textContent?.trim() ?? '',
    naturalWidth: (figure.querySelector('img') as HTMLImageElement | null)?.naturalWidth ?? 0,
  })));
  expect(coverRows.every((cover) => cover.src.startsWith('/images/works/'))).toBe(true);
  expect(coverRows.every((cover) => cover.alt.length > 0 && cover.credit.includes('Original cover artwork by Aporia.'))).toBe(true);

  await page.goto('/library/works/meditations/');
  const detailCover = page.locator('.work-profile__artwork .entry-artwork--cover img');
  await expect(detailCover).toHaveAttribute('alt', /.+/);
  await expect.poll(() => detailCover.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test('keeps collection artwork and credits within phone-width layouts', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ['/philosophers/', '/ideas/']) {
    await page.goto(path);
    const artwork = page.locator('.collection-page .entry-artwork').first();
    const image = artwork.locator('img');
    if (await image.count()) {
      await expect(image).toHaveAttribute('alt', /.+/);
    } else {
      await expect(artwork.locator('[role="img"]')).toHaveAttribute('aria-label', /.+/);
    }
    await expect(artwork.locator('.entry-artwork__credit')).toBeVisible();

    const horizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(horizontalOverflow).toBe(false);
  }
});

test('keeps philosopher profiles navigable and readable at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/philosophers/friedrich-nietzsche/');
  await expect(page.getByRole('heading', { name: 'Friedrich Nietzsche', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'On this page' }).click();
  await expect(page.getByRole('navigation', { name: 'On this page' })).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Reading progress' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sources and further reading' })).toBeVisible();
  await page.getByRole('link', { name: 'Criticisms, debates, and legacy' }).click();
  await expect(page).toHaveURL(/#profile-section-criticisms-debates-and-legacy/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

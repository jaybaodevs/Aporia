import { expect, test } from '@playwright/test';

const globalSearch = (page: import('@playwright/test').Page) => page.getByRole('dialog', { name: 'What are you seeking?' });

const periodLabels: Record<string, string> = {
  ancient: 'Ancient',
  'late-antiquity': 'Late Antiquity',
  contemporary: 'Contemporary',
};

async function selectPeriod(page: import('@playwright/test').Page, period: keyof typeof periodLabels) {
  await page.getByRole('button', { name: 'Historical period' }).click();
  await page.getByRole('menuitemradio', { name: periodLabels[period] }).click();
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
  await page.getByLabel('Sort philosophers').selectOption('name-asc');
  await expect(page.locator('.philosopher-directory__card h2').first()).toHaveText('Al-Ghazali');
  await page.getByLabel('Sort philosophers').selectOption('oldest');
  await expect(page.locator('.philosopher-directory__card h2').first()).toHaveText('Confucius');
  await page.getByLabel('Sort philosophers').selectOption('newest');
  await expect(page.locator('.philosopher-directory__card h2').first()).toHaveText('Simone de Beauvoir');
  await page.getByLabel('Sort philosophers').selectOption('name-asc');

  await page.getByLabel('Philosophers per page').selectOption('24');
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
  await expect(page.getByRole('status')).toContainText('Showing 1–1 of 1 philosophers');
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

  await page.getByLabel('Filter by author').selectOption('Plato');
  await expect(page).toHaveURL(/author=Plato/);
  await expect(page.getByRole('link', { name: 'The Republic', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'The Enchiridion', exact: true })).toHaveCount(0);
  await page.getByLabel('Filter by period').selectOption('ancient');
  await expect(page).toHaveURL(/period=ancient/);

  await page.getByLabel('Filter by author').selectOption('all');
  await page.getByLabel('Filter by period').selectOption('all');
  await page.getByLabel('Works per page').selectOption('24');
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

test('browses the Ideas encyclopedia with concise cards and shareable pagination', async ({ page }) => {
  await page.goto('/ideas/');
  await expect(page.getByRole('heading', { level: 1, name: 'The Ideas.' })).toBeVisible();
  await expect(page.getByText('Concepts, questions, and the nature of thought.')).toBeVisible();
  await expect(page.locator('.idea-directory__grid > li')).toHaveCount(12);
  await expect(page.locator('.idea-directory__card .entry-artwork--concept').first()).toBeVisible();
  await expect(page.locator('.idea-directory__summary').first()).toHaveCSS('-webkit-line-clamp', '3');

  const search = page.getByRole('searchbox', { name: 'Search ideas' });
  await search.fill('仁');
  await expect(page).toHaveURL(/q=%E4%BB%81/);
  await expect(page.getByRole('link', { name: 'Ren (仁)', exact: true })).toBeVisible();
  await search.fill('');
  await page.getByLabel('Sort ideas').selectOption('name-asc');
  await expect(page.getByRole('link', { name: 'Absurdism', exact: true })).toBeVisible();
  await page.getByLabel('Sort ideas').selectOption('curated');
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByRole('status')).toContainText('Showing 13\u201324 of 30 ideas');
  await page.goBack();
  await expect(page.getByRole('status')).toContainText('Showing 1\u201312 of 30 ideas');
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
    await page.goto('http://127.0.0.1:4174' + path);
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

  await page.route('https://thumb.wikimedia.org/**', (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('/philosophers/');
  await expect(page.getByRole('img', { name: /Portrait unavailable for/ }).first()).toBeVisible();
  await expect(page.locator('.philosopher-directory__grid .entry-artwork__credit a')).toHaveCount(24);
});

test('loads a sourced philosopher profile directly and after refresh', async ({ page }) => {
  const response = await page.goto('/philosophers/friedrich-nietzsche/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1, name: 'Friedrich Nietzsche' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Stanford Encyclopedia of Philosophy/i })).toHaveAttribute(
    'href',
    'https://plato.stanford.edu/entries/nietzsche/',
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Friedrich Nietzsche' })).toBeVisible();
});

test('shows source context on an idea entry', async ({ page }) => {
  await page.goto('/ideas/nihilism/');
  await expect(page.getByRole('heading', { level: 1, name: 'Nihilism' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Internet Encyclopedia of Philosophy/i })).toHaveAttribute(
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
  await search.getByRole('searchbox', { name: 'Search philosophers, ideas, and works' }).fill('psychological needs');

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
  const response = await page.goto('http://127.0.0.1:4174/ideas/nihilism/');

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
      await page.getByLabel('Philosophers per page').selectOption('48');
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
  await expect(page.getByText(/often rendered in English as benevolence/i)).toBeVisible();
  await expect(page.getByText(/depends on context/i)).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Stanford Encyclopedia of Philosophy: Confucius', exact: true }),
  ).toHaveAttribute('href', 'https://plato.stanford.edu/entries/confucius/');
});

test('Phase 2: shows Analects metadata, rights caveat, sources, and Legge reading link', async ({ page }) => {
  await page.goto('/library/works/analects/');
  await expect(page.getByText('Lunyu (論語)', { exact: true })).toBeVisible();
  await expect(page.getByText(/Compiled over time; textual fixing by the 2nd century BCE/i)).toBeVisible();
  await expect(page.getByText(/historically layered/i)).toBeVisible();
  await expect(page.getByText('Attribution', { exact: true })).toBeVisible();
  await expect(page.getByText('Traditionally associated with Confucius', { exact: true })).toBeVisible();
  await expect(page.getByText('Author', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Confucius', exact: true })).toBeVisible();
  await expect(page.getByText('James Legge', { exact: true })).toBeVisible();
  await expect(page.getByText(/public domain in the U\.S\..*jurisdiction/i)).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Read James Legge’s English translation at Project Gutenberg', exact: true }),
  ).toHaveAttribute('href', 'https://www.gutenberg.org/ebooks/3330');
  await expect(
    page.getByRole('link', { name: 'Stanford Encyclopedia of Philosophy: Confucius', exact: true }),
  ).toHaveAttribute('href', 'https://plato.stanford.edu/entries/confucius/');
  await expect(
    page.getByRole('link', { name: 'Project Gutenberg: The Analects of Confucius', exact: true }),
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
  const response = await page.goto('http://127.0.0.1:4174/library/works/analects/');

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
    await page.getByLabel(pageSizeLabel).selectOption('48');
    const links = path === '/philosophers/'
      ? page.locator('.philosopher-directory__profile-link[href]')
      : path === '/ideas/'
        ? page.locator('.idea-directory__profile-link[href]')
        : page.locator('.work-directory__profile-link[href]');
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
test('prioritizes an author’s linked work in philosopher continuation links', async ({ page }) => {
  await page.goto('/philosophers/socrates/');
  const related = page.locator('.related-section .entry-list');
  await expect(related.locator('a').first()).toHaveAttribute('href', '/library/works/apology/');
  await expect(related.locator('a')).toHaveCount(4);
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
  for (const [path, selector, count] of [
    ['/philosophers/', '.entry-artwork--portrait', 35],
    ['/ideas/', '.entry-artwork--concept', 30],
  ] as const) {
    await page.goto(path);
    await page.getByLabel(path === '/philosophers/' ? 'Philosophers per page' : 'Ideas per page').selectOption('48');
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
  for (const [path, kind, source] of [
    ['/philosophers/socrates/', 'portrait', /^https:\/\/(thumb|upload)\.wikimedia\.org\//],
    ['/ideas/nihilism/', 'concept', '/images/ideas/nihilism.svg'],
  ] as const) {
    await page.goto(path);
    const artwork = page.locator('.reading-header .entry-artwork');
    await expect(artwork).toHaveClass(new RegExp('entry-artwork--' + kind));
    await expect(artwork.locator('img')).toHaveAttribute('alt', /.+/);
    await expect(artwork.locator('figcaption')).toBeVisible();
    await expect(artwork.locator('img')).toHaveAttribute('src', source);
  }
});

test('shows original cover artwork for every library work and on work detail pages', async ({ page }) => {
  await page.goto('/library/');
  await page.getByLabel('Works per page').selectOption('48');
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
  const detailCover = page.locator('.reading-header .entry-artwork--cover img');
  await expect(detailCover).toHaveAttribute('alt', /.+/);
  await expect.poll(() => detailCover.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test('keeps collection artwork and credits within phone-width layouts', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ['/philosophers/', '/ideas/']) {
    await page.goto(path);
    const artwork = page.locator('.collection-page .entry-artwork').first();
    await expect(artwork.locator('img')).toHaveAttribute('alt', /.+/);
    await expect(artwork.locator('.entry-artwork__credit')).toBeVisible();

    const horizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(horizontalOverflow).toBe(false);
  }
});

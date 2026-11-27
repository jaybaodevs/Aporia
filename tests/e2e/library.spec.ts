import { expect, test } from '@playwright/test';

for (const [path, heading] of [
  ['/philosophers/', 'Philosophers'],
  ['/ideas/', 'Ideas'],
  ['/library/', 'Library'],
] as const) {
  test('browses the collection at ' + path, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.locator('main a[href^="/"]')).not.toHaveCount(0);
  });
}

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
  await page.getByRole('searchbox', { name: 'Search the library' }).fill('  bAsEl  ');

  await expect(page.getByRole('link', { name: /Friedrich Nietzsche/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Nihilism/i })).toHaveCount(0);
});

test('searches within an entry introduction', async ({ page }) => {
  await page.goto('/search/');
  await page.getByRole('searchbox', { name: 'Search the library' }).fill('psychological needs');

  await expect(page.getByRole('link', { name: /Friedrich Nietzsche/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Nihilism/i })).toHaveCount(0);
});
test('filters catalog results by entry type', async ({ page }) => {
  await page.goto('/search/');
  await page.getByLabel('Content type').selectOption('idea');

  await expect(page.getByRole('link', { name: /Nihilism/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Friedrich Nietzsche/i })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Thus Spoke Zarathustra/i })).toHaveCount(0);
});

test('shows a clear empty state when a search has no matches', async ({ page }) => {
  await page.goto('/search/');
  await page.getByRole('searchbox', { name: 'Search the library' }).fill('no such entry');

  await expect(page.getByRole('status')).toContainText(/0 (entries|results)/i);
  await expect(page.getByText(/no entries match/i)).toBeVisible();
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
    for (const title of titles) {
      await expect(page.getByRole('main').getByRole('link', { name: title, exact: true })).toBeVisible();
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
  await page.getByRole('searchbox', { name: 'Search the library' }).fill('ren');
  await expect(page.getByRole('main').getByRole('link', { name: 'Ren (仁)', exact: true })).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search the library' }).fill('Confucius');
  await page.getByLabel('Content type').selectOption('work');
  await expect(page.getByRole('main').getByRole('link', { name: 'The Analects', exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'Confucius', exact: true })).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('link', { name: 'Ren (仁)', exact: true })).toHaveCount(0);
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
    const links = page.locator('.collection-page .entry-list a[href]');
    const hrefs = await links.evaluateAll((elements) => elements.map((element) => (element as HTMLAnchorElement).getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThanOrEqual(30);
    await expect(page.getByRole('link', { name: expected, exact: true })).toBeVisible();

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
  await page.getByRole('searchbox', { name: 'Search the library' }).fill('dependent origination');
  await expect(page.getByRole('link', { name: 'Dependent Origination', exact: true })).toBeVisible();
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
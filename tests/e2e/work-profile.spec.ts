import { expect, test } from '@playwright/test';

test('renders a work as an editorial reading room page', async ({ page }) => {
  await page.goto('/library/works/thus-spoke-zarathustra/');

  await expect(page.getByRole('heading', { level: 1, name: 'Thus Spoke Zarathustra' })).toBeVisible();
  await expect(page.getByText('Also sprach Zarathustra', { exact: true })).toBeVisible();
  await expect(page.locator('.work-profile__author').getByRole('link', { name: 'Friedrich Nietzsche', exact: true })).toHaveAttribute('href', '/philosophers/friedrich-nietzsche/');
  await expect(page.getByText(/Editorial reading time/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Read the Thomas Common translation/ })).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('heading', { name: 'Sources and editions.' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'On this page' })).toBeVisible();
});

test('keeps the authored work article readable with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:' + (process.env.APORIA_TEST_PORT ?? '4174') + '/library/works/thus-spoke-zarathustra/');
    await expect(page.getByRole('heading', { level: 1, name: 'Thus Spoke Zarathustra' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'A book that argues through a voice' })).toBeVisible();
    await expect(page.getByText(/Nietzsche wrote Thus Spoke Zarathustra between 1883 and 1885/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sources and editions.' })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('work pages keep the cover and prose within narrow viewports', async ({ page }) => {
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/library/works/analects/');
    await expect(page.getByRole('heading', { level: 1, name: 'The Analects' })).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      body: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(dimensions.body, 'page should not overflow at ' + width + 'px').toBeLessThanOrEqual(dimensions.viewport);
  }
});

test('renders all batch-three expansions and their cited article prose', async ({ page }) => {
  const cases = [
    { slug: 'poetics', title: 'The Poetics', section: 'Plot as an object of judgment' },
    { slug: 'enchiridion', title: 'The Enchiridion', section: 'A compact work transmitted through a teacher’s school' },
    { slug: 'meditations', title: 'Meditations', section: 'A private practice rather than a finished treatise' },
  ];

  for (const item of cases) {
    await page.goto('/library/works/' + item.slug + '/');
    await expect(page.getByRole('heading', { level: 1, name: item.title })).toBeVisible();
    await expect(page.getByRole('heading', { name: item.section })).toBeVisible();
    const paragraphs = await page.locator('.work-profile__prose p').allTextContents();
    const articleWords = paragraphs.join(' ').trim().split(/\s+/u).filter(Boolean).length;
    expect(articleWords, item.slug + ' should render the expanded prose').toBeGreaterThanOrEqual(5000);
    await expect(page.locator('.work-profile__prose a[href*="plato.stanford.edu"]').first()).toHaveAttribute('target', '_blank');
  }
});

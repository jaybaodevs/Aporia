import { expect, test } from '@playwright/test';

const examples = [
  { title: 'Immanuel Kant', route: '/philosophers/immanuel-kant/', intro: '#profile-introduction' },
  { title: 'Nihilism', route: '/ideas/nihilism/', intro: '#idea-introduction' },
  { title: 'Thus Spoke Zarathustra', route: '/library/works/thus-spoke-zarathustra/', intro: '#work-introduction' },
];

test('uses the article title, numbered sections, and an introduction destination in the shared contents rail', async ({ page }) => {
  for (const example of examples) {
    await page.goto(example.route);
    await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 4000 });

    const contents = page.locator('.philosopher-profile__contents');
    await expect(contents.locator('[data-editorial-article-title]')).toHaveText(example.title);
    const introductionLink = contents.getByRole('link', { name: 'Back to introduction' });
    await expect(introductionLink).toHaveAttribute('href', example.intro);
    await expect(page.locator('.philosopher-profile__prose .editorial-section-heading__number').first()).toHaveText('01');
    const firstSectionHref = await contents.locator('.philosopher-profile__contents-list > li a').first().getAttribute('href');
    expect(firstSectionHref).toBeTruthy();
    await expect(page.locator(firstSectionHref!)).toHaveCount(1);
    const firstCitationHref = await page.locator('.profile-inline-citation a').first().getAttribute('href');
    expect(firstCitationHref).toMatch(/^#/);
    await expect(page.locator(firstCitationHref!)).toHaveCount(1);
    await introductionLink.click();
    await expect(page).toHaveURL(new RegExp(example.intro.replace('#', '\\#') + '$'));
    await expect(page.locator(example.intro)).toBeInViewport();
  }
});

test('uses a balanced desktop measure with a legible contents rail and clear column gap', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/philosophers/immanuel-kant/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 4000 });

  const measurements = await page.evaluate(() => {
    const article = document.querySelector<HTMLElement>('.philosopher-profile__article')!;
    const contents = article.querySelector<HTMLElement>('.philosopher-profile__contents')!;
    const prose = article.querySelector<HTMLElement>('.philosopher-profile__prose')!;
    const contentsRect = contents.getBoundingClientRect();
    const proseRect = prose.getBoundingClientRect();
    return {
      article: article.getBoundingClientRect().width,
      contents: contentsRect.width,
      prose: proseRect.width,
      gap: proseRect.left - contentsRect.right,
    };
  });

  expect(measurements.article).toBeGreaterThanOrEqual(1200);
  expect(measurements.article).toBeLessThanOrEqual(1360);
  expect(measurements.contents).toBeGreaterThanOrEqual(220);
  expect(measurements.contents).toBeLessThanOrEqual(250);
  expect(measurements.prose).toBeGreaterThanOrEqual(680);
  expect(measurements.prose).toBeLessThanOrEqual(760);
  expect(measurements.gap).toBeGreaterThanOrEqual(56);
  expect(measurements.gap).toBeLessThanOrEqual(80);
});

test('reading progress reaches the article end when the final prose line meets the viewport bottom', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/library/works/thus-spoke-zarathustra/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 4000 });

  const prose = page.locator('.work-profile__prose');
  const progress = page.getByRole('progressbar', { name: 'Reading progress' });
  await page.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    window.scrollTo(0, rect.top + window.scrollY);
  }, await prose.elementHandle());
  await expect(progress).toHaveAttribute('aria-valuenow', '0');

  const endPosition = await prose.evaluate((element) => Math.ceil(element.getBoundingClientRect().bottom + window.scrollY - window.innerHeight));
  await page.evaluate((position) => window.scrollTo(0, position), endPosition);
  await expect(progress).toHaveAttribute('aria-valuenow', '100');
});

test('allows keyboard users to collapse nested contents while keeping the active subsection exposed', async ({ page }) => {
  await page.goto('/philosophers/friedrich-nietzsche/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 4000 });

  const contents = page.locator('.philosopher-profile__contents');
  const group = contents.locator('.editorial-contents__group').first();
  const toggle = group.getByRole('button', { name: /subsections for/i });
  const subsection = group.locator('.philosopher-profile__contents-item--nested a').first();
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(subsection).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await subsection.click();
  await expect(subsection).toHaveAttribute('aria-current', 'location');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
});

test('keeps the article title and reading progress available when mobile contents are collapsed', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ideas/nihilism/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 4000 });

  const contents = page.locator('.philosopher-profile__contents');
  const toggle = contents.getByRole('button', { name: 'On this page' });
  await expect(contents.locator('[data-editorial-article-title]')).toHaveText('Nihilism');
  await expect(contents.getByRole('progressbar', { name: 'Reading progress' })).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(contents.getByRole('navigation', { name: 'On this page' })).toBeVisible();
});

test('shows desktop article contents and mobile collapsible contents without horizontal overflow', async ({ page }) => {
  for (const width of [1440, 1024, 820, 768, 390, 320]) {
    for (const { route } of examples) {
      await page.setViewportSize({ width, height: width < 500 ? 844 : 960 });
      await page.goto(route);
      await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 4000 });
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
      }));
      expect(dimensions.document, `horizontal overflow at ${width}px on ${route}`).toBeLessThanOrEqual(dimensions.viewport);
      await expect(page.locator('.philosopher-profile__contents')).toBeVisible();
    }
  }
});

test('keeps article prose and the mobile contents links available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/library/works/thus-spoke-zarathustra/');
  await expect(page.locator('.philosopher-profile__contents nav')).toBeVisible();
  await expect(page.locator('.work-profile__prose > section').first()).toBeVisible();
  await expect(page.locator('.philosopher-profile__section p').first()).toBeVisible();
  await context.close();
});

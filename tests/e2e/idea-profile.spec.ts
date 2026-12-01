import { expect, test } from '@playwright/test';

const ideaSlugs = [
  'nihilism', 'ren', 'eudaimonia', 'virtue-ethics', 'stoicism', 'epicureanism',
  'socratic-questioning', 'platonic-forms', 'philosophical-skepticism', 'empiricism',
  'rationalism', 'mind-body-problem', 'free-will', 'social-contract', 'utilitarianism',
  'categorical-imperative', 'existentialism', 'absurdism', 'bad-faith', 'feminist-philosophy',
  'double-consciousness', 'dao', 'wu-wei', 'li-ritual-propriety', 'junzi',
  'mencius-moral-sprouts', 'xunzi-human-nature', 'emptiness', 'dependent-origination',
  'anatta-no-self',
];

test('renders an idea as a sourced editorial profile with generated reading navigation', async ({ page }) => {
  await page.goto('/ideas/nihilism/');

  const profile = page.locator('.idea-profile');
  await expect(profile).toBeVisible();
  await expect(profile.getByRole('heading', { level: 1, name: 'Nihilism' })).toBeVisible();
  await expect(profile.locator('.idea-profile__question')).toContainText('The central question');
  await expect(profile.getByRole('navigation', { name: 'On this page' }).getByRole('link').first()).toBeVisible();
  await expect(profile.getByRole('progressbar', { name: 'Reading progress' })).toBeAttached();
  await expect(profile.locator('.idea-profile__sources a[href^="https://"]')).not.toHaveCount(0);
  await expect(profile.locator('.idea-profile__relationships a[href^="/philosophers/"]')).not.toHaveCount(0);
  await expect(profile.locator('.idea-profile__related-ideas a[href^="/ideas/"]')).not.toHaveCount(0);
});

test('keeps related Idea cards on profiles in their existing compact variant', async ({ page }) => {
  await page.goto('/ideas/nihilism/');
  const relatedIdeas = page.locator('.idea-profile__related-ideas');
  await expect(relatedIdeas.locator('a[href^="/ideas/"]')).not.toHaveCount(0);
  await expect(relatedIdeas.locator('.related-content-card__relationship')).not.toHaveCount(0);
  await expect(relatedIdeas.locator('.idea-directory__item--showcase')).toHaveCount(0);
  await expect(relatedIdeas.locator('.idea-directory__central-question')).toHaveCount(2);
});

test('keeps expanded ideas readable and free of horizontal overflow on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ideas/nihilism/');
  const profile = page.locator('.idea-profile');
  await expect(profile).toBeVisible();
  await expect(page.getByRole('button', { name: 'On this page' })).toBeVisible();
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await page.evaluate(() => ({ document: document.documentElement.scrollWidth, viewport: innerWidth }));
    expect(dimensions.document, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test('renders complete sourced reading structure on every existing Idea route', async ({ page }) => {
  for (const slug of ideaSlugs) {
    await page.goto('/ideas/' + slug + '/');
    const profile = page.locator('.idea-profile');
    await expect(profile, slug).toBeVisible();
    await expect(profile.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(profile.locator('.idea-profile__question')).toBeVisible();
    await expect(profile.getByRole('navigation', { name: 'On this page' })).toBeVisible();
    await expect(profile.locator('.idea-profile__prose')).toBeVisible();
    await expect(profile.locator('.idea-profile__sources a[href^="https://"]')).not.toHaveCount(0);
    const brokenCitationTargets = await profile.locator('.profile-inline-citation a').evaluateAll((links) =>
      links.flatMap((link) => {
        const id = new URL((link as HTMLAnchorElement).href).hash.slice(1);
        return document.getElementById(id) ? [] : [id];
      }),
    );
    expect(brokenCitationTargets, slug + ': citation targets').toEqual([]);
  }
});

test('keeps Idea prose available without JavaScript and respects reduced motion', async ({ browser, page }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const noScriptPage = await context.newPage();
  await noScriptPage.goto('/ideas/nihilism/');
  await expect(noScriptPage.getByRole('heading', { level: 1, name: 'Nihilism' })).toBeVisible();
  await expect(noScriptPage.locator('.idea-profile__prose')).toContainText('Historical use and changing scope');
  await context.close();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/ideas/nihilism/');
  const animation = await page.locator('.idea-profile__artwork').evaluate((element) => getComputedStyle(element).animationName);
  expect(animation).toBe('none');
});

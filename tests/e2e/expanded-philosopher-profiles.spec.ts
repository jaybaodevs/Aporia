import { expect, test } from '@playwright/test';

const expandedSlugs = [
  'epictetus', 'marcus-aurelius', 'confucius', 'laozi', 'zhuangzi', 'mencius', 'xunzi', 'nagarjuna',
  'augustine-of-hippo', 'avicenna', 'al-ghazali', 'averroes', 'maimonides', 'ibn-khaldun', 'dogen', 'shankara',
  'thomas-hobbes', 'rene-descartes', 'john-locke', 'baruch-spinoza', 'david-hume', 'jean-jacques-rousseau',
  'immanuel-kant', 'mary-wollstonecraft', 'john-stuart-mill', 'soren-kierkegaard', 'w-e-b-du-bois',
  'karl-marx', 'henry-david-thoreau', 'simone-de-beauvoir',
];

test('renders all 30 expanded profiles with substantial cited sections and source lists', async ({ page }) => {
  for (const slug of expandedSlugs) {
    await page.goto(`/philosophers/${slug}/`, { waitUntil:'domcontentloaded' });
    const profile = page.locator('.philosopher-profile');
    await expect(profile, slug).toBeVisible();
    await expect(profile.getByRole('heading', { level:1 }), slug).toBeVisible();
    const sections = profile.locator('.philosopher-profile__section:not(.philosopher-profile__sources)');
    expect(await sections.count(), slug).toBeGreaterThanOrEqual(13);
    expect(await sections.locator('.profile-inline-citation').count(), slug).toBeGreaterThanOrEqual(13);
    expect(await profile.locator('.philosopher-profile__sources a[target="_blank"]').count(), slug).toBeGreaterThanOrEqual(2);
  }
});

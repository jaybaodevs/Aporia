import { expect, test } from '@playwright/test';

test('separates adjacent inline source citations on the local philosopher profile', async ({ page }) => {
  await page.goto('/philosophers/friedrich-nietzsche/');
  const adjacentCitations = page.locator('.profile-inline-citation + .profile-inline-citation');
  await expect(adjacentCitations.first()).toBeVisible();
  await expect.poll(() => adjacentCitations.first().evaluate((citation) =>
    getComputedStyle(citation, '::before').content,
  )).toBe('"·"');
});

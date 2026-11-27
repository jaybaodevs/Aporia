import { expect, test } from '@playwright/test';
import { setupAdminAuth } from './admin-auth.setup';

test('admin_redirects_anonymous_visitors_to_login', async ({ page }) => {
  await page.goto('/admin/');
  await expect(page.getByRole('heading', { name: 'Owner sign in' })).toBeVisible();
  await expect(page.getByRole('link', { name: /sign up/i })).toHaveCount(0);
});

test('admin_has_no_signup_route', async ({ page }) => {
  const response = await page.goto('/admin/signup/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /page not found/i })).toBeVisible();
});

test('admin_shell_is_not_indexed_and_contains_no_private_content', async ({ page }) => {
  await page.goto('/admin/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('main')).not.toContainText(/draft content|private preview/i);
});

test.describe('authenticated admin access', () => {
  let localUsers: Awaited<ReturnType<typeof setupAdminAuth>>;

  test.beforeAll(async ({}, testInfo) => {
    try {
      localUsers = await setupAdminAuth();
    } catch (error) {
      testInfo.skip(true, 'Local Supabase Auth is unreachable: ' + (error instanceof Error ? error.message : 'unknown error'));
    }
  });

  test.afterAll(async () => {
    await localUsers?.teardown();
  });

  test('admin_hides_content_from_non_owner_users', async ({ page }) => {
    await page.goto('/admin/');
    await page.getByLabel('Email address').fill(localUsers.nonOwner.email);
    await page.getByLabel('Password').fill(localUsers.nonOwner.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).toContainText(/owner access is required/i);
    await expect(page.getByText(/content editing tools are being prepared/i)).toHaveCount(0);
  });

  test('admin_owner_can_sign_in_and_sign_out', async ({ page }) => {
    await page.goto('/admin/');
    await page.getByLabel('Email address').fill(localUsers.owner.email);
    await page.getByLabel('Password').fill(localUsers.owner.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Signed in as ' + localUsers.owner.email + '.')).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { name: 'Owner sign in' })).toBeVisible();
  });

  test('admin_dashboard_filters_and_searches_the_catalog', async ({ page }) => {
    const slug = 'dashboard-search-e2e-' + Date.now();
    const itemId = await localUsers.createPublishedIdea(slug);
    try {
      await page.goto('/admin/');
      await page.getByLabel('Email address').fill(localUsers.owner.email);
      await page.getByLabel('Password').fill(localUsers.owner.password);
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page.getByRole('navigation', { name: 'Content sections' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Content library' })).toBeVisible();
      await page.getByLabel('Search content').fill(slug);
      await expect(page.locator('[data-content-item-id="' + itemId + '"]')).toBeVisible();
      await page.getByLabel('Search content').fill('nothing-matches-this-phrase');
      await expect(page.getByText('No entries match your filters.')).toBeVisible();
      await page.getByLabel('Search content').clear();
      await page.getByRole('navigation', { name: 'Content sections' }).getByRole('button', { name: 'Ideas' }).click();
      await expect(page.getByLabel('Content kind')).toHaveValue('idea');
      await expect(page.locator('[data-content-item-id="' + itemId + '"]')).toBeVisible();
    } finally {
      await localUsers.deleteContentItem('idea', slug);
    }
  });

  test('admin_owner_can_create_and_save_versioned_drafts', async ({ page }) => {
    const slug = 'admin-e2e-' + Date.now();
    await page.goto('/admin/');
    await page.getByLabel('Email address').fill(localUsers.owner.email);
    await page.getByLabel('Password').fill(localUsers.owner.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('button', { name: 'New content' })).toBeVisible();

    await page.getByRole('button', { name: 'New content' }).click();
    await page.getByLabel('Content kind').selectOption('idea');
    await page.getByLabel('Slug').fill(slug);
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByRole('alert')).toContainText('Complete the required fields');
    await page.getByLabel('Title', { exact: true }).fill('Admin test idea');
    await page.getByLabel('Summary').fill('A draft created through the owner editor.');
    await page.getByLabel('Artwork source').fill('/images/ideas/ren.svg');
    await page.getByLabel('Artwork alternative text').fill('A simple conceptual form.');
    await page.getByLabel('Artwork credit').fill('Original conceptual artwork by Aporia.');
    await page.getByLabel('Section 1 heading').fill('A test section');
    await page.getByLabel('Section 1 paragraphs').fill('A sourced paragraph for the test.');
    await page.getByLabel('Source 1 label').fill('Stanford Encyclopedia of Philosophy');
    await page.getByLabel('Source 1 URL').fill('https://plato.stanford.edu/entries/');
    try {
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByRole('status')).toContainText('Draft version 1 saved');
    await expect(page.getByText('Preview: Admin test idea')).toBeVisible();

    expect(await page.locator('.admin-editor').getAttribute('data-content-item-id')).toBeTruthy();
    await page.getByLabel('Summary').fill('A revised draft that keeps its earlier snapshot.');
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByRole('status')).toContainText('Draft version 2 saved');
    await expect(page.getByText('Version 1 · Archived')).toBeVisible();

    await page.getByRole('button', { name: 'Restore version 1 as draft' }).click();
    await expect(page.getByRole('status')).toContainText('Version 1 restored as a new draft');

    await page.getByRole('button', { name: 'Archive draft' }).click();
    await expect(page.getByRole('status')).toContainText('Draft archived');

    } finally {
      await localUsers.deleteContentItem('idea', slug);
    }
  });

  test('admin_owner_keeps_published_version_unchanged_while_editing', async ({ page }) => {
    const slug = 'admin-published-e2e-' + Date.now();
    const itemId = await localUsers.createPublishedIdea(slug);
    try {
      await page.goto('/admin/');
      await page.getByLabel('Email address').fill(localUsers.owner.email);
      await page.getByLabel('Password').fill(localUsers.owner.password);
      await page.getByRole('button', { name: 'Sign in' }).click();

      const row = page.locator('[data-content-item-id="' + itemId + '"]');
      await expect(row).toContainText('Published fixture');
      await row.getByRole('button', { name: 'Edit draft' }).click();
      await page.getByLabel('Summary').fill('A new private draft summary.');
      await page.getByRole('button', { name: 'Save draft' }).click();
      await expect(page.getByRole('status')).toContainText('Draft version 2 saved');

      const published = await localUsers.readPublishedVersion(itemId);
      expect(published).toHaveLength(1);
      expect(published[0]).toEqual({
        version_number: 1,
        payload: expect.objectContaining({ title: 'Published fixture' }),
      });
    } finally {
      await localUsers.deleteContentItem('idea', slug);
    }
  });

  test('admin_owner_gets_queued_build_status_after_publish_request', async ({ page }) => {
    const slug = 'admin-publish-e2e-' + Date.now();
    let versionId = '';
    await page.route('**/functions/v1/publish-content', async (route) => {
      const request = route.request();
      const body = request.postDataJSON() as { versionId: string };
      versionId = body.versionId;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ published: true, build: { status: 'queued', jobId: 'local-job', state: 'PENDING' } }),
      });
    });

    try {
      await page.goto('/admin/');
      await page.getByLabel('Email address').fill(localUsers.owner.email);
      await page.getByLabel('Password').fill(localUsers.owner.password);
      await page.getByRole('button', { name: 'Sign in' }).click();
      await page.getByRole('button', { name: 'New content' }).click();
      const slugField = page.getByLabel('Slug');
      await slugField.fill(slug);
      await page.getByLabel('Title', { exact: true }).fill('Publication test');
      await page.getByLabel('Summary').fill('A locally validated publication fixture.');
      await page.getByLabel('Artwork source').fill('/images/ideas/stoicism.svg');
      await page.getByLabel('Artwork alternative text').fill('Abstract test illustration.');
      await page.getByLabel('Section 1 heading').fill('Context');
      await page.getByLabel('Section 1 paragraphs').fill('A locally authored test paragraph.');
      await page.getByLabel('Source 1 label').fill('Stanford Encyclopedia of Philosophy');
      await page.getByLabel('Source 1 URL').fill('https://plato.stanford.edu/entries/');
      await page.getByRole('button', { name: 'Save draft' }).click();
      await expect(page.getByRole('status')).toContainText('Draft version 1 saved');
      await page.getByRole('button', { name: 'Back to entries' }).click();
      const row = page.locator('[data-content-item-id]').filter({ hasText: slug });
      await row.getByRole('button', { name: 'Publish version 1' }).click();
      await expect(page.locator('.admin-notice')).toContainText('Vercel build queued');
      expect(versionId).toMatch(/^[0-9a-f-]{36}$/i);
    } finally {
      await localUsers.deleteContentItem('idea', slug);
    }
  });

  test('admin_owner_can_request_a_rebuild_for_published_content', async ({ page }) => {
    const slug = 'admin-rebuild-e2e-' + Date.now();
    const itemId = await localUsers.createPublishedIdea(slug);
    let versionId = '';
    await page.route('**/functions/v1/publish-content', async (route) => {
      versionId = (route.request().postDataJSON() as { versionId: string }).versionId;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ published: true, build: { status: 'queued', jobId: 'rebuild-job', state: 'PENDING' } }),
      });
    });

    try {
      await page.goto('/admin/');
      await page.getByLabel('Email address').fill(localUsers.owner.email);
      await page.getByLabel('Password').fill(localUsers.owner.password);
      await page.getByRole('button', { name: 'Sign in' }).click();
      const row = page.locator('[data-content-item-id="' + itemId + '"]');
      await row.getByRole('button', { name: 'Rebuild published version 1' }).click();
      await expect(page.locator('.admin-notice')).toContainText('Vercel build queued');
      expect(versionId).toMatch(/^[0-9a-f-]{36}$/i);
    } finally {
      await localUsers.deleteContentItem('idea', slug);
    }
  });

  test('admin_owner_can_confirm_unpublish_and_see_rejected_build', async ({ page }) => {
    const slug = 'admin-unpublish-e2e-' + Date.now();
    const itemId = await localUsers.createPublishedIdea(slug);
    let action = '';
    await page.route('**/functions/v1/publish-content', async (route) => {
      action = (route.request().postDataJSON() as { action: string }).action;
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        unpublished: true, build: { status: 'rejected', message: 'The content is unpublished in Supabase, but no Vercel Deploy Hook is configured.' },
      }) });
    });
    try {
      await page.goto('/admin/');
      await page.getByLabel('Email address').fill(localUsers.owner.email);
      await page.getByLabel('Password').fill(localUsers.owner.password);
      await page.getByRole('button', { name: 'Sign in' }).click();
      page.once('dialog', (dialog) => dialog.accept());
      await page.locator('[data-content-item-id="' + itemId + '"]').getByRole('button', { name: 'Unpublish version 1' }).click();
      await expect(page.locator('.admin-notice')).toContainText('The public site has not been rebuilt');
      expect(action).toBe('unpublish');
    } finally {
      await localUsers.deleteContentItem('idea', slug);
    }
  });

  test('admin_owner_can_upload_private_draft_artwork_with_credits', async ({ page }) => {
    const slug = 'admin-media-e2e-' + Date.now();
    let storagePath = '';
    try {
    await page.goto('/admin/');
    await page.getByLabel('Email address').fill(localUsers.owner.email);
    await page.getByLabel('Password').fill(localUsers.owner.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByRole('button', { name: 'New content' }).click();
    await page.getByLabel('Content kind').selectOption('idea');
    await page.getByLabel('Slug').fill(slug);
    await page.getByLabel('Upload artwork image').setInputFiles({
      name: 'draft.png',
      mimeType: 'image/png',
      buffer: Buffer.from('local private media fixture'),
    });

    await page.getByLabel('Title', { exact: true }).fill('Private media test');
    await page.getByLabel('Summary').fill('An idea with a private draft image.');
    await page.getByLabel('Artwork alternative text').fill('A local test image.');
    await page.getByLabel('Artwork credit').fill('Owner-provided test artwork.');
    await page.getByLabel('Creator').fill('Local test creator');
    await page.getByLabel('Source title').fill('Local test file');
    await page.getByLabel('License', { exact: true }).fill('CC BY 4.0');
    await page.getByLabel('License URL').fill('https://creativecommons.org/licenses/by/4.0/');
    await page.getByLabel('Section 1 heading').fill('Context');
    await page.getByLabel('Section 1 paragraphs').fill('A locally authored test paragraph.');
    await page.getByLabel('Source 1 label').fill('Stanford Encyclopedia of Philosophy');
    await page.getByLabel('Source 1 URL').fill('https://plato.stanford.edu/entries/');
    await expect(page.getByRole('status')).toContainText('Artwork uploaded privately');

      await page.getByRole('button', { name: 'Save draft' }).click();
      await expect(page.getByRole('status')).toContainText('Draft version 1 saved');
      await expect(page.locator('.admin-preview__surface img[src*="/storage/v1/object/sign/content-drafts/"]')).toHaveCount(1);
      storagePath = await page.locator('.admin-editor').getAttribute('data-storage-path') ?? '';
      expect(storagePath).toContain('/' + slug + '/');

      await page.getByRole('button', { name: 'Back to entries' }).click();
      const savedRow = page.locator('[data-content-item-id]').filter({ hasText: slug });
      await savedRow.getByRole('button', { name: 'Edit draft' }).click();
      await page.getByLabel('Reuse saved draft artwork').selectOption({ label: 'Version 1 · draft' });
      await expect(page.locator('.admin-preview__surface img[src*="/storage/v1/object/sign/content-drafts/"]')).toHaveCount(1);

      const publicKey = process.env.APORIA_SUPABASE_PUBLISHABLE_KEY;
      const projectUrl = process.env.APORIA_SUPABASE_URL;
      expect(publicKey).toBeTruthy();
      expect(projectUrl).toBeTruthy();
      const anonymousRead = await page.request.get(
        projectUrl + '/storage/v1/object/content-drafts/' + storagePath.split('/').map(encodeURIComponent).join('/'),
        { headers: { apikey: publicKey! } },
      );
      expect(anonymousRead.ok()).toBe(false);
    } finally {
      if (!storagePath) {
        storagePath = await page.locator('.admin-editor').getAttribute('data-storage-path').catch(() => null) ?? '';
      }
      if (storagePath) await localUsers.deleteStorageObject(storagePath);
      await localUsers.deleteContentItem('idea', slug);
    }
  });
});

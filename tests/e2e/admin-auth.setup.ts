import { execFileSync } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { resolve } from 'node:path';

type LocalAuthUser = { id: string; email: string; password: string };

function readStatus(): { url: string; serviceKey: string } {
  const cli = resolve(process.platform === 'win32' ? 'node_modules/.bin/supabase.cmd' : 'node_modules/.bin/supabase');
  const output = execFileSync(cli, ['status', '--output', 'env'], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      SUPABASE_HOME: resolve('.supabase-home'),
    },
  });
  const values = new Map<string, string>();
  for (const line of output.split(/\r?\n/)) {
    const match = line.match(/^([A-Z_]+)=(.*)$/);
    if (match) values.set(match[1], match[2].replace(/^"|"$/g, ''));
  }
  const url = values.get('API_URL');
  const serviceKey = values.get('SERVICE_ROLE_KEY');
  if (!url?.startsWith('http://127.0.0.1:') || !serviceKey) {
    throw new Error('Admin browser tests require an unlinked local Supabase stack.');
  }
  return { url, serviceKey };
}

async function createUser(
  url: string,
  serviceKey: string,
  appMetadata: Record<string, string>,
  userMetadata: Record<string, string>,
): Promise<LocalAuthUser> {
  const email = `admin-test-${randomUUID()}@example.test`;
  const password = randomBytes(24).toString('base64url');
  const response = await fetch(url + '/auth/v1/admin/users', {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      authorization: 'Bearer ' + serviceKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ email, password, email_confirm: true, app_metadata: appMetadata, user_metadata: userMetadata }),
  });
  if (!response.ok) throw new Error('Could not create a local auth fixture (' + response.status + ').');
  const user = await response.json() as { id: string };
  return { id: user.id, email, password };
}

async function deleteUser(url: string, serviceKey: string, userId: string) {
  await fetch(url + '/auth/v1/admin/users/' + userId, {
    method: 'DELETE',
    headers: { apikey: serviceKey, authorization: 'Bearer ' + serviceKey },
  });
}

export async function setupAdminAuth() {
  const { url, serviceKey } = readStatus();
  const owner = await createUser(url, serviceKey, { role: 'owner' }, {});
  const nonOwner = await createUser(url, serviceKey, {}, { role: 'owner' });

  return {
    owner,
    nonOwner,
    createPublishedIdea: async (slug: string) => {
      const itemResponse = await fetch(url + '/rest/v1/content_items', {
        method: 'POST',
        headers: {
          apikey: serviceKey,
          authorization: 'Bearer ' + serviceKey,
          'content-type': 'application/json',
          prefer: 'return=representation',
        },
        body: JSON.stringify({ kind: 'idea', slug }),
      });
      if (!itemResponse.ok) throw new Error('Could not create the published content fixture.');
      const [item] = await itemResponse.json() as Array<{ id: string }>;
      const versionResponse = await fetch(url + '/rest/v1/content_versions', {
        method: 'POST',
        headers: {
          apikey: serviceKey,
          authorization: 'Bearer ' + serviceKey,
          'content-type': 'application/json',
          prefer: 'return=minimal',
        },
        body: JSON.stringify({
          content_item_id: item.id,
          version_number: 1,
          status: 'published',
          payload: {
            title: 'Published fixture',
            summary: 'The current public edition remains unchanged while a draft is edited.',
            artwork: { kind: 'concept', src: '/images/ideas/ren.svg', alt: 'A test fixture artwork.', credit: 'Original conceptual artwork by Aporia.' },
            sections: [{ heading: 'Published section', paragraphs: ['This is a local test fixture.'] }],
            sources: [{ label: 'Test source', href: 'https://plato.stanford.edu/entries/' }],
          },
        }),
      });
      if (!versionResponse.ok) throw new Error('Could not create the published version fixture.');
      return item.id;
    },
    readPublishedVersion: async (itemId: string) => {
      const response = await fetch(url + '/rest/v1/content_versions?content_item_id=eq.' + encodeURIComponent(itemId) + '&status=eq.published&select=version_number,payload', {
        headers: { apikey: serviceKey, authorization: 'Bearer ' + serviceKey },
      });
      if (!response.ok) throw new Error('Could not read the published test version.');
      return await response.json() as Array<{ version_number: number; payload: { title: string } }>;
    },
    deleteContentItem: async (kind: string, slug: string) => {
      await fetch(url + '/rest/v1/content_items?kind=eq.' + encodeURIComponent(kind) + '&slug=eq.' + encodeURIComponent(slug), {
        method: 'DELETE',
        headers: {
          apikey: serviceKey,
          authorization: 'Bearer ' + serviceKey,
        },
      });
    },
    deleteStorageObject: async (path: string) => {
      const safePath = path.split('/').map(encodeURIComponent).join('/');
      await fetch(url + '/storage/v1/object/content-drafts/' + safePath, {
        method: 'DELETE',
        headers: { apikey: serviceKey, authorization: 'Bearer ' + serviceKey },
      });
    },
    teardown: async () => {
    await Promise.all([
      deleteUser(url, serviceKey, owner.id),
      deleteUser(url, serviceKey, nonOwner.id),
    ]);
    },
  };
}

import { randomBytes, randomUUID } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { migrationAction, normalizeMigrationRecords } from './migrate-content-core.mjs';
import { readStaticContent } from './static-content-export.mjs';

function localSettings() {
  const cli = resolve(process.platform === 'win32' ? 'node_modules/.bin/supabase.cmd' : 'node_modules/.bin/supabase');
  let output;
  try {
    output = execFileSync(cli, ['status', '--output', 'env'], {
      encoding: 'utf8',
      shell: process.platform === 'win32',
      env: { ...process.env, SUPABASE_HOME: resolve('.supabase-home') },
    });
  } catch {
    throw new Error('Start the unlinked local Supabase stack before importing content.');
  }
  const values = new Map();
  for (const line of output.split(/\r?\n/)) {
    const match = line.match(/^([A-Z_]+)=(.*)$/);
    if (match) values.set(match[1], match[2].replace(/^"|"$/g, ''));
  }
  const url = values.get('API_URL');
  const publishableKey = values.get('PUBLISHABLE_KEY') ?? values.get('ANON_KEY');
  const serviceKey = values.get('SERVICE_ROLE_KEY');
  if (!url?.startsWith('http://127.0.0.1:') || !publishableKey || !serviceKey) {
    throw new Error('Content import only supports an unlinked loopback Supabase stack.');
  }
  return { url, publishableKey, serviceKey };
}

function ensureCompiledContent() {
  const result = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json'], {
    cwd: process.cwd(),
    env: { ...process.env, APORIA_CONTENT_SOURCE: '' },
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Could not compile the authored static catalog for import.');
}

function apiHeaders(publishableKey, accessToken) {
  return {
    apikey: publishableKey,
    Authorization: 'Bearer ' + accessToken,
    'Content-Type': 'application/json',
  };
}

async function requestJson(url, options, description) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error('Could not reach local Supabase while ' + description + '.');
  }
  if (!response.ok) throw new Error('Local Supabase returned HTTP ' + response.status + ' while ' + description + '.');
  if (response.status === 204) return null;
  try {
    return await response.json();
  } catch {
    throw new Error('Local Supabase returned an unreadable response while ' + description + '.');
  }
}

async function signInOwner(url, publishableKey) {
  const email = 'content-import-' + randomUUID() + '@example.test';
  const password = randomBytes(32).toString('base64url');
  const adminHeaders = {
    apikey: localServiceKey,
    Authorization: 'Bearer ' + localServiceKey,
    'Content-Type': 'application/json',
  };
  const created = await requestJson(url + '/auth/v1/admin/users', {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ email, password, email_confirm: true, app_metadata: { role: 'owner' }, user_metadata: {} }),
  }, 'creating a temporary local owner');

  try {
    const session = await requestJson(url + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }, 'signing in the temporary local owner');
    if (!created?.id || !session?.access_token) throw new Error('Local owner sign-in returned incomplete credentials.');
    return { userId: created.id, accessToken: session.access_token, adminHeaders };
  } catch (error) {
    if (created?.id) await fetch(url + '/auth/v1/admin/users/' + created.id, { method: 'DELETE', headers: adminHeaders });
    throw error;
  }
}

async function findItem(url, headers, kind, slug) {
  const endpoint = new URL('/rest/v1/content_items', url);
  endpoint.searchParams.set('select', 'id,kind,slug');
  endpoint.searchParams.set('kind', 'eq.' + kind);
  endpoint.searchParams.set('slug', 'eq.' + slug);
  endpoint.searchParams.set('limit', '1');
  const rows = await requestJson(endpoint, { headers }, 'checking content identities');
  return rows?.[0] ?? null;
}

async function findVersions(url, headers, itemId) {
  const endpoint = new URL('/rest/v1/content_versions', url);
  endpoint.searchParams.set('select', 'id,version_number,status,payload');
  endpoint.searchParams.set('content_item_id', 'eq.' + itemId);
  endpoint.searchParams.set('order', 'version_number.desc');
  return await requestJson(endpoint, { headers }, 'checking existing content versions');
}

async function saveDraft(url, headers, record, itemId) {
  await requestJson(url + '/rest/v1/rpc/save_content_draft', {
    method: 'POST', headers,
    body: JSON.stringify({ p_kind: record.kind, p_slug: record.slug, p_payload: record.payload, p_item_id: itemId }),
  }, 'saving an imported draft');
  const item = await findItem(url, headers, record.kind, record.slug);
  if (!item) throw new Error('The imported content item was not returned after saving its draft.');
  const versions = await findVersions(url, headers, item.id);
  const draft = versions.find((version) => version.status === 'draft');
  if (!draft) throw new Error('The imported content draft was not returned after saving it.');
  return { item, draft };
}

async function publishDraft(url, headers, versionId, payload) {
  await requestJson(url + '/rest/v1/rpc/publish_content_version', {
    method: 'POST', headers,
    body: JSON.stringify({ p_version_id: versionId, p_payload: payload }),
  }, 'publishing an imported content version');
}

let localServiceKey = '';

const settings = localSettings();
localServiceKey = settings.serviceKey;
ensureCompiledContent();
const staticContent = await readStaticContent();
const records = normalizeMigrationRecords(staticContent.entries, staticContent.featuredQuotes);
const counts = Object.fromEntries(['philosopher', 'idea', 'work', 'featured_quote'].map((kind) => [
  kind,
  records.filter((record) => record.kind === kind).length,
]));
const owner = await signInOwner(settings.url, settings.publishableKey);
const userHeaders = apiHeaders(settings.publishableKey, owner.accessToken);
let imported = 0;
let skipped = 0;

try {
  for (const record of records) {
    const item = await findItem(settings.url, userHeaders, record.kind, record.slug);
    const versions = item ? await findVersions(settings.url, userHeaders, item.id) : [];
    const identicalPublished = versions.find((version) =>
      version.status === 'published' && migrationAction(version, record.payload) === 'skip'
    );
    if (identicalPublished) {
      skipped += 1;
      continue;
    }

    const existingDraft = versions.find((version) => version.status === 'draft');
    const decision = migrationAction(existingDraft, record.payload);
    if (decision === 'publish_existing_draft') {
      await publishDraft(settings.url, userHeaders, existingDraft.id, record.payload);
    } else {
      const { draft } = await saveDraft(settings.url, userHeaders, record, item?.id ?? null);
      await publishDraft(settings.url, userHeaders, draft.id, record.payload);
    }
    imported += 1;
  }

  console.log(JSON.stringify({ imported, skipped, counts }));
} finally {
  await fetch(settings.url + '/auth/v1/admin/users/' + owner.userId, {
    method: 'DELETE',
    headers: owner.adminHeaders,
  });
}

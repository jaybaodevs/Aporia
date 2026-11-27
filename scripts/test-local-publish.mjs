import { randomBytes, randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { resolve } from 'node:path';

function getLocalSettings() {
  const cliPath = resolve('node_modules/supabase/dist/supabase.js');
  const output = execFileSync(process.execPath, [cliPath, 'status', '--output', 'env'], {
    encoding: 'utf8',
    env: { ...process.env, SUPABASE_HOME: resolve('.supabase-home') },
  });
  const values = new Map();
  for (const line of output.split(/\r?\n/)) {
    const match = line.match(/^([A-Z_]+)=(.*)$/);
    if (match) values.set(match[1], match[2].replace(/^"|"$/g, ''));
  }
  const url = values.get('API_URL');
  const publishableKey = values.get('PUBLISHABLE_KEY') ?? values.get('ANON_KEY');
  const serviceKey = values.get('SERVICE_ROLE_KEY');
  if (!url?.startsWith('http://127.0.0.1:') || !publishableKey || !serviceKey) {
    throw new Error('This integration check only runs against an unlinked loopback Supabase stack.');
  }
  return { url, publishableKey, serviceKey, cliPath };
}

async function expectOk(response, message) {
  if (response.ok) return response;
  throw new Error(message + ' (HTTP ' + response.status + ').');
}

const settings = getLocalSettings();
const fixtureId = randomUUID();
const slug = 'publish-smoke-' + Date.now();
const publishedPath = `published/idea/${slug}/v1.png`;
const password = randomBytes(32).toString('base64url');
const email = 'publish-smoke-' + fixtureId + '@example.test';
const adminHeaders = {
  apikey: settings.serviceKey,
  Authorization: 'Bearer ' + settings.serviceKey,
  'Content-Type': 'application/json',
};
let actualUserId = '';
let sourcePath = '';
let functionProcess;
let functionOutput = '';

async function requestJson(url, options, description) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(description + ' failed (HTTP ' + response.status + ').');
  if (response.status === 204) return null;
  return await response.json();
}

async function startFunction() {
  functionProcess = spawn(process.execPath, [settings.cliPath, 'functions', 'serve', 'publish-content', '--env-file', 'supabase/functions/.env.example'], {
    cwd: process.cwd(),
    env: { ...process.env, SUPABASE_HOME: resolve('.supabase-home') },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  functionProcess.stdout.setEncoding('utf8');
  functionProcess.stderr.setEncoding('utf8');
  functionProcess.stdout.on('data', (chunk) => { functionOutput += chunk; });
  functionProcess.stderr.on('data', (chunk) => { functionOutput += chunk; });

  const startedAt = Date.now();
  while (!functionOutput.includes('/functions/v1/publish-content')) {
    if (functionProcess.exitCode !== null) throw new Error('The local Edge Function runtime did not start.');
    if (Date.now() - startedAt > 60_000) throw new Error('Timed out starting the local Edge Function runtime.');
    await new Promise((resolveWait) => setTimeout(resolveWait, 250));
  }
}

try {
  const created = await requestJson(settings.url + '/auth/v1/admin/users', {
    method: 'POST', headers: adminHeaders,
    body: JSON.stringify({ email, password, email_confirm: true, app_metadata: { role: 'owner' }, user_metadata: {} }),
  }, 'Creating local owner fixture');
  actualUserId = created.id;
  sourcePath = `drafts/${actualUserId}/${slug}/fixture.png`;

  const session = await requestJson(settings.url + '/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: { apikey: settings.publishableKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }, 'Signing in local owner fixture');
  const userHeaders = {
    apikey: settings.publishableKey,
    Authorization: 'Bearer ' + session.access_token,
    'Content-Type': 'application/json',
  };

  await expectOk(await fetch(settings.url + '/storage/v1/object/content-drafts/' + sourcePath.split('/').map(encodeURIComponent).join('/'), {
    method: 'POST',
    headers: { ...userHeaders, 'Content-Type': 'image/png', 'x-upsert': 'false' },
    body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/b9sAAAAASUVORK5CYII=', 'base64'),
  }), 'Uploading private artwork');

  const payload = {
    title: 'Local publication smoke test',
    summary: 'A temporary record used to verify private media promotion.',
    artwork: {
      kind: 'concept', src: '', alt: 'A one-pixel local test image.', credit: 'Original conceptual artwork by Aporia.',
      storageBucket: 'content-drafts', storagePath: sourcePath,
      creator: 'Local test fixture', sourceTitle: 'Temporary test image', license: 'CC0',
      licenseHref: 'https://creativecommons.org/publicdomain/zero/1.0/',
    },
    sections: [{ heading: 'Context', paragraphs: ['Temporary test content.'] }],
    sources: [{ label: 'Stanford Encyclopedia of Philosophy', href: 'https://plato.stanford.edu/entries/' }],
  };
  const draft = await requestJson(settings.url + '/rest/v1/rpc/save_content_draft', {
    method: 'POST', headers: userHeaders,
    body: JSON.stringify({ p_kind: 'idea', p_slug: slug, p_payload: payload, p_item_id: null }),
  }, 'Saving owner draft');

  await startFunction();
  const publishResponse = await fetch(settings.url + '/functions/v1/publish-content', {
    method: 'POST', headers: userHeaders,
    body: JSON.stringify({ versionId: draft.id }),
  });
  if (!publishResponse.ok) {
    const body = await publishResponse.text();
    throw new Error('Calling the local publish function failed (HTTP ' + publishResponse.status + '): ' + body + '\n' + functionOutput.slice(-1800));
  }
  const publish = await publishResponse.json();
  if (!publish.published || publish.build?.status !== 'rejected') {
    throw new Error('The function did not publish and report the expected unconfigured-hook state.');
  }

  const versions = await requestJson(settings.url + '/rest/v1/content_versions?select=status,payload&content_item_id=eq.' + draft.content_item_id + '&status=eq.published', {
    headers: { apikey: settings.publishableKey },
  }, 'Reading the public version');
  if (versions.length !== 1 || versions[0].payload.artwork.storagePath || versions[0].payload.artwork.storageBucket) {
    throw new Error('The published payload still contains private media metadata.');
  }
  const publicArtworkResponse = await fetch(settings.url + '/storage/v1/object/public/content-published/' + publishedPath.split('/').map(encodeURIComponent).join('/'));
  await expectOk(publicArtworkResponse, 'Reading promoted public artwork');
  const privateArtworkResponse = await fetch(settings.url + '/storage/v1/object/content-drafts/' + sourcePath.split('/').map(encodeURIComponent).join('/'), {
    headers: { apikey: settings.publishableKey },
  });
  if (privateArtworkResponse.ok) throw new Error('Anonymous access to private draft artwork unexpectedly succeeded.');

  const unpublish = await requestJson(settings.url + '/functions/v1/publish-content', {
    method: 'POST', headers: userHeaders, body: JSON.stringify({ versionId: draft.id, action: 'unpublish' }),
  }, 'Unpublishing the local fixture');
  if (!unpublish.unpublished || unpublish.build?.status !== 'rejected') {
    throw new Error('The function did not unpublish and report the expected unconfigured-hook state.');
  }
  const visibleAfterUnpublish = await requestJson(settings.url + '/rest/v1/content_versions?select=id&id=eq.' + draft.id, {
    headers: { apikey: settings.publishableKey },
  }, 'Checking unpublished visibility');
  if (visibleAfterUnpublish.length !== 0) throw new Error('Anonymous readers can still see the unpublished version.');
  const rebuild = await requestJson(settings.url + '/functions/v1/publish-content', {
    method: 'POST', headers: userHeaders, body: JSON.stringify({ versionId: draft.id, action: 'rebuild' }),
  }, 'Retrying the build after unpublishing');
  if (!rebuild.rebuild || rebuild.build?.status !== 'rejected') throw new Error('The rebuild retry did not report the expected hook state.');

  console.log(JSON.stringify({ published: true, unpublished: true, anonymousVersionsAfterUnpublish: visibleAfterUnpublish.length, buildStatus: unpublish.build.status, publicArtworkStatus: publicArtworkResponse.status, privateArtworkAnonymousStatus: privateArtworkResponse.status }));
} finally {
  if (functionProcess && functionProcess.exitCode === null) {
    functionProcess.kill('SIGINT');
  }
  if (actualUserId) {
    await fetch(settings.url + '/storage/v1/object/content-drafts/' + sourcePath.split('/').map(encodeURIComponent).join('/'), { method: 'DELETE', headers: adminHeaders });
    await fetch(settings.url + '/storage/v1/object/content-published/' + publishedPath.split('/').map(encodeURIComponent).join('/'), { method: 'DELETE', headers: adminHeaders });
    await fetch(settings.url + '/rest/v1/content_items?kind=eq.idea&slug=eq.' + encodeURIComponent(slug), { method: 'DELETE', headers: adminHeaders });
    await fetch(settings.url + '/auth/v1/admin/users/' + actualUserId, { method: 'DELETE', headers: adminHeaders });
  }
}

import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { spawnSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
import { normalizeExpandedProfileRecords, normalizeMigrationRecords, planHostedImport } from './migrate-content-core.mjs';
import { readStaticContent } from './static-content-export.mjs';
import { readExpandedPhilosopherRecords } from './profile-expansion-source.mjs';
import { validateHostedImportSettings } from './hosted-import-guard.mjs';

function readPassword(prompt) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
    throw new Error('Run this command in an interactive PowerShell window so the password can be masked.');
  }
  return new Promise((resolvePassword, rejectPassword) => {
    let password = '';
    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    const finish = (error) => {
      stdin.removeListener('data', onData);
      stdin.setRawMode(false);
      stdout.write('\n');
      if (error) rejectPassword(error);
      else resolvePassword(password);
    };
    const onData = (chunk) => {
      for (const character of chunk.toString('utf8')) {
        if (character === '\u0003') return finish(new Error('Cancelled.'));
        if (character === '\r' || character === '\n') return finish();
        if (character === '\u0008' || character === '\u007f') {
          if (password.length) {
            password = password.slice(0, -1);
            stdout.write('\b \b');
          }
        } else if (character >= ' ') {
          password += character;
          stdout.write('*');
        }
      }
    };
    stdin.on('data', onData);
  });
}

function ensureCompiledContent() {
  const result = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json'], {
    cwd: process.cwd(),
    env: { ...process.env, APORIA_CONTENT_SOURCE: '' },
    stdio: 'inherit',
  });
  if (result.error || result.status !== 0) throw new Error('Could not compile the authored static catalog for import.');
}

function countKinds(records) {
  return Object.fromEntries(['philosopher', 'idea', 'work', 'featured_quote'].map((kind) => [
    kind, records.filter((record) => record.kind === kind).length,
  ]));
}

async function prepareImport(client, records, { replacePublished = false, requireExistingDraft = false } = {}) {
  const plans = [];
  const conflicts = [];
  for (const record of records) {
    const { data: item, error: itemError } = await client.from('content_items')
      .select('id,kind,slug').eq('kind', record.kind).eq('slug', record.slug).maybeSingle();
    if (itemError) throw new Error('Could not read the hosted catalog.');
    const versionsResult = item
      ? await client.from('content_versions').select('id,version_number,status,payload')
        .eq('content_item_id', item.id).order('version_number', { ascending: false })
      : { data: [], error: null };
    if (versionsResult.error) throw new Error('Could not read hosted content versions.');
    const versions = versionsResult.data ?? [];
    const { action } = planHostedImport(record.payload, versions, { replacePublished, requireExistingDraft });
    plans.push({ record, item, versions, action });
    if (action === 'conflict') conflicts.push(record.kind + ':' + record.slug);
  }
  if (conflicts.length) {
    throw new Error('Hosted import found ' + conflicts.length + ' record(s) that differ from the authored catalog and made no changes. First conflict: ' + conflicts[0] + '.');
  }
  return plans;
}

async function importRecords(client, plans) {
  let imported = 0;
  let skipped = 0;
  for (const { record, item, versions, action } of plans) {
    if (action === 'skip') {
      skipped += 1;
      continue;
    }

    const existingDraft = versions.find((version) => version.status === 'draft');
    let draftId;
    if (action === 'publish_existing_draft') {
      draftId = existingDraft.id;
    } else {
      const { error } = await client.rpc('save_content_draft', {
        p_kind: record.kind,
        p_slug: record.slug,
        p_payload: record.payload,
        p_item_id: item?.id ?? null,
      });
      if (error) throw new Error('Could not save a hosted content draft.');
      const { data: refreshedItem, error: refreshItemError } = await client.from('content_items')
        .select('id').eq('kind', record.kind).eq('slug', record.slug).single();
      if (refreshItemError) throw new Error('Could not find the saved hosted item.');
      const { data: refreshedVersions, error: refreshVersionsError } = await client.from('content_versions')
        .select('id,status').eq('content_item_id', refreshedItem.id).order('version_number', { ascending: false });
      if (refreshVersionsError) throw new Error('Could not find the saved hosted draft.');
      draftId = refreshedVersions.find((version) => version.status === 'draft')?.id;
    }
    if (!draftId) throw new Error('Hosted content draft is missing its version ID.');
    const { error: publishError } = await client.rpc('publish_content_version', {
      p_version_id: draftId,
      p_payload: record.payload,
    });
    if (publishError) throw new Error('Could not publish an imported hosted version.');
    imported += 1;
  }
  return { imported, skipped };
}

async function verifyPublishedIdeas(client, records) {
  for (const record of records) {
    const { data: item, error: itemError } = await client.from('content_items')
      .select('id').eq('kind', 'idea').eq('slug', record.slug).maybeSingle();
    if (itemError || !item) throw new Error('Could not verify the published Idea ' + record.slug + '.');
    const { data: versions, error: versionsError } = await client.from('content_versions')
      .select('id,version_number,status,payload').eq('content_item_id', item.id)
      .order('version_number', { ascending: false });
    if (versionsError || planHostedImport(record.payload, versions ?? []).action !== 'skip') {
      throw new Error('The published Idea could not be verified for ' + record.slug + '.');
    }
  }
  return records.length;
}

async function main() {
  const settings = validateHostedImportSettings(
    process.env.APORIA_HOSTED_SUPABASE_URL,
    process.env.APORIA_HOSTED_SUPABASE_PUBLISHABLE_KEY,
  );
  ensureCompiledContent();
  const profilesOnly = process.argv.includes('--profiles-only');
  const ideasOnly = process.argv.includes('--ideas-only');
  if (profilesOnly && ideasOnly) throw new Error('Choose either --profiles-only or --ideas-only.');
  let records;
  if (profilesOnly) {
    records = normalizeExpandedProfileRecords(await readExpandedPhilosopherRecords());
  } else {
    const source = await readStaticContent();
    records = normalizeMigrationRecords(source.entries, source.featuredQuotes);
    if (ideasOnly) {
      records = records.filter((record) => record.kind === 'idea');
      if (records.length !== 30 || new Set(records.map((record) => record.slug)).size !== 30) {
        throw new Error('Idea-only publication requires exactly 30 unique authored Ideas.');
      }
    }
  }
  const counts = countKinds(records);
  stdout.write('Target: hosted Aporia project (jyiewaqbmlcflpblunph)\n');
  stdout.write('Validated import: ' + JSON.stringify(counts) + ' — ' + records.length + ' records.\n');
  if (profilesOnly) {
    stdout.write('Profile-only mode publishes the authored expanded philosopher profiles; ideas, works, and featured quotes are untouched.\n');
  } else if (ideasOnly) {
    stdout.write('Idea-only mode publishes the 30 existing owner drafts and archives their prior published versions. Other content is untouched. No Vercel build is triggered.\n');
  } else {
    stdout.write('This publishes the initial catalog in Supabase. It does not deploy the public site.\n');
  }

  const rl = createInterface({ input: stdin, output: stdout });
  try {
    const email = (await rl.question('Owner email: ')).trim();
    if (!email) throw new Error('Owner email is required.');
    rl.close();
    const password = await readPassword('Owner password (masked): ');
    const client = createClient(settings.url, settings.publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
    const { data: sessionData, error: signInError } = await client.auth.signInWithPassword({ email, password });
    if (signInError || !sessionData.user) throw new Error('Hosted sign-in failed.');
    if (sessionData.user.app_metadata?.role !== 'owner') {
      await client.auth.signOut({ scope: 'local' });
      throw new Error('This account is not the configured owner.');
    }
    try {
      const plans = await prepareImport(client, records, {
        replacePublished: profilesOnly || ideasOnly,
        requireExistingDraft: ideasOnly,
      });
      if (ideasOnly && plans.some((plan) => !['publish_existing_draft', 'skip'].includes(plan.action))) {
        throw new Error('Idea-only publication found an Idea without a matching approved draft. No content was changed.');
      }
      if (profilesOnly) {
        stdout.write('Profiles in scope: ' + plans.map((plan) => plan.record.slug).join(', ') + '\n');
      } else if (ideasOnly) {
        stdout.write('Ideas in scope: ' + plans.map((plan) => plan.record.slug).join(', ') + '\n');
      }
      const planned = plans.filter((plan) => plan.action !== 'skip').length;
      const alreadyCurrent = plans.length - planned;
      stdout.write('Ready to publish: ' + planned + ' record(s); already current: ' + alreadyCurrent + '.\n');
      const confirmation = profilesOnly
        ? 'PUBLISH ' + records.length + ' PHILOSOPHER PROFILES TO APORIA HOSTED PROJECT'
        : ideasOnly
          ? 'PUBLISH 30 APPROVED IDEA DRAFTS TO APORIA HOSTED PROJECT'
          : 'IMPORT ' + records.length + ' RECORDS TO APORIA HOSTED PROJECT';
      const confirmRl = createInterface({ input: stdin, output: stdout });
      let response;
      try {
        response = await confirmRl.question('To continue, type: ' + confirmation + '\n> ');
      } finally {
        confirmRl.close();
      }
      if (response !== confirmation) throw new Error('Import cancelled; the hosted catalog was not changed.');

      const result = await importRecords(client, plans);
      const verified = ideasOnly ? await verifyPublishedIdeas(client, records) : null;
      stdout.write(JSON.stringify({ ...result, counts, ...(ideasOnly ? { verifiedPublished: verified } : {}) }) + '\n');
    } finally {
      await client.auth.signOut({ scope: 'local' });
    }
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  const message = error?.message === 'Cancelled.' ? 'Import cancelled.' : error?.message;
  console.error(message || 'Hosted import failed.');
  process.exitCode = 1;
});

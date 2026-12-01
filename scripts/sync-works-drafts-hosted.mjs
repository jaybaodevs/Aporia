import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { spawnSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
import {
  normalizeMigrationRecords,
  planWorkDraftSync,
  selectExpandedWorkRecords,
} from './migrate-content-core.mjs';
import { readStaticContent } from './static-content-export.mjs';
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
  if (result.error || result.status !== 0) throw new Error('Could not compile the authored static catalog for work draft sync.');
}

async function readExpandedWorks() {
  ensureCompiledContent();
  const source = await readStaticContent();
  const normalized = normalizeMigrationRecords(source.entries, source.featuredQuotes);
  const expansion = JSON.parse(await readFile(new URL('../resources/content/work-expansion.json', import.meta.url), 'utf8'));
  if (!Array.isArray(expansion) || expansion.length === 0) {
    throw new Error('Work expansion source is empty; no drafts will be saved.');
  }
  return selectExpandedWorkRecords(normalized, expansion.map((record) => record?.slug));
}

async function prepareDraftSync(client, records) {
  const plans = [];
  const conflicts = [];
  for (const record of records) {
    const { data: item, error: itemError } = await client.from('content_items')
      .select('id,kind,slug').eq('kind', 'work').eq('slug', record.slug).maybeSingle();
    if (itemError) throw new Error('Could not read hosted work identity ' + record.slug + '.');

    const versionsResult = item
      ? await client.from('content_versions').select('id,version_number,status,payload')
        .eq('content_item_id', item.id).order('version_number', { ascending: false })
      : { data: [], error: null };
    if (versionsResult.error) throw new Error('Could not read hosted work versions for ' + record.slug + '.');

    const versions = versionsResult.data ?? [];
    const { action } = planWorkDraftSync(record.payload, versions);
    plans.push({ record, item, action });
    if (action === 'conflict') conflicts.push(record.slug);
  }

  if (conflicts.length) {
    throw new Error('Draft sync found ' + conflicts.length + ' different existing owner draft(s) and made no changes. First conflict: ' + conflicts[0] + '. Review those drafts in the admin CMS, then retry.');
  }
  return plans;
}

async function saveDrafts(client, plans) {
  let saved = 0;
  let skipped = 0;
  for (const { record, item, action } of plans) {
    if (action === 'skip') {
      skipped += 1;
      continue;
    }
    const { error } = await client.rpc('save_content_draft', {
      p_kind: 'work',
      p_slug: record.slug,
      p_payload: record.payload,
      p_item_id: item?.id ?? null,
    });
    if (error) throw new Error('Could not save the private work draft for ' + record.slug + '.');
    saved += 1;
  }
  return { saved, skipped };
}

async function main() {
  const records = await readExpandedWorks();
  if (process.argv.includes('--preflight')) {
    stdout.write(JSON.stringify({
      kind: 'work',
      draftSource: 'authored static expansion',
      total: records.length,
      slugs: records.map((record) => record.slug),
      publishes: 0,
    }) + '\n');
    return;
  }
  const settings = validateHostedImportSettings(
    process.env.APORIA_HOSTED_SUPABASE_URL,
    process.env.APORIA_HOSTED_SUPABASE_PUBLISHABLE_KEY,
  );
  stdout.write('Target: hosted Aporia project (jyiewaqbmlcflpblunph)\n');
  stdout.write('Validated private-draft source: ' + records.length + ' currently expanded Library work(s).\n');
  stdout.write('Unexpanded works are not changed. This sync only calls save_content_draft; published versions are preserved.\n');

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
      const plans = await prepareDraftSync(client, records);
      const toSave = plans.filter((plan) => plan.action === 'save_new_draft');
      const alreadyCurrent = plans.length - toSave.length;
      stdout.write('Ready to save: ' + toSave.length + ' private draft(s); already current: ' + alreadyCurrent + '.\n');
      const expectedConfirmation = 'SAVE ' + records.length + ' PRIVATE WORK DRAFTS TO APORIA HOSTED PROJECT';
      const confirmRl = createInterface({ input: stdin, output: stdout });
      let response;
      try {
        response = await confirmRl.question('To continue, type: ' + expectedConfirmation + '\n> ');
      } finally {
        confirmRl.close();
      }
      if (response !== expectedConfirmation) throw new Error('Draft sync cancelled; the hosted catalog was not changed.');

      const result = await saveDrafts(client, plans);
      stdout.write(JSON.stringify({ ...result, kind: 'work', total: records.length }) + '\n');
    } finally {
      await client.auth.signOut({ scope: 'local' });
    }
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  const message = error?.message === 'Cancelled.' ? 'Draft sync cancelled.' : error?.message;
  console.error(message || 'Hosted work draft sync failed.');
  process.exitCode = 1;
});

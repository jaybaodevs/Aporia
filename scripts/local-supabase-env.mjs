import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

function parseEnvLines(output) {
  const values = new Map();
  for (const line of output.split(/\r?\n/)) {
    const match = line.match(/^([A-Z_]+)=(.*)$/);
    if (match) values.set(match[1], match[2].replace(/^"|"$/g, ''));
  }
  return values;
}

export function parseLocalSupabaseEnv(output) {
  const values = parseEnvLines(output);
  const url = values.get('API_URL');
  const publishableKey = values.get('PUBLISHABLE_KEY') ?? values.get('ANON_KEY');
  if (!url?.startsWith('http://127.0.0.1:') || !publishableKey) {
    throw new Error('E2E requires an unlinked local Supabase stack with a publishable key.');
  }
  return { url, publishableKey };
}

export function loadLocalSupabaseEnv() {
  let output;
  try {
    const cliPath = resolve(process.platform === 'win32' ? 'node_modules/.bin/supabase.cmd' : 'node_modules/.bin/supabase');
    output = execFileSync(cliPath, ['status', '--output', 'env'], {
      encoding: 'utf8',
      shell: process.platform === 'win32',
      env: {
        ...process.env,
        SUPABASE_HOME: resolve('.supabase-home'),
      },
    });
  } catch {
    throw new Error('Could not read local Supabase settings. Start the unlinked local stack before running E2E tests.');
  }
  return parseLocalSupabaseEnv(output);
}

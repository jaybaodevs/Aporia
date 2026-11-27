import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { loadLocalSupabaseEnv } from './local-supabase-env.mjs';

const { url, publishableKey } = loadLocalSupabaseEnv();
const env = {
  ...process.env,
  APORIA_SUPABASE_URL: url,
  APORIA_SUPABASE_PUBLISHABLE_KEY: publishableKey,
  APORIA_CONTENT_SOURCE: 'supabase',
};

function run(script, args = []) {
  const result = spawnSync(process.execPath, [resolve(script), ...args], {
    cwd: process.cwd(),
    env,
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run('node_modules/typescript/bin/tsc', ['--noEmit']);
run('node_modules/typescript/bin/tsc', ['-p', 'tsconfig.build.json']);
run('scripts/build.mjs');
run('node_modules/@playwright/test/cli.js', ['test', ...process.argv.slice(2)]);

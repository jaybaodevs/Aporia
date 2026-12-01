import { spawnSync } from 'node:child_process';
import { stdout } from 'node:process';
import { readStaticContent } from './static-content-export.mjs';
import { auditWorkEntries } from './library-expansion-core.mjs';

function ensureCompiledContent() {
  const result = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json'], {
    cwd: process.cwd(),
    env: { ...process.env, APORIA_CONTENT_SOURCE: '' },
    stdio: 'inherit',
  });
  if (result.error || result.status !== 0) throw new Error('Could not compile the authored static Library catalog.');
}

async function main() {
  ensureCompiledContent();
  const { entries } = await readStaticContent();
  const rows = auditWorkEntries(entries);
  stdout.write(JSON.stringify({
    scope: 'checked-in authored static catalog',
    total: rows.length,
    complete: rows.filter((row) => row.status === 'complete').length,
    incomplete: rows.filter((row) => row.status === 'incomplete').length,
    totalSubstantiveWords: rows.reduce((total, row) => total + row.wordCount, 0),
    works: rows,
  }, null, 2) + '\n');
}

main().catch((error) => {
  console.error(error?.message || 'Library expansion audit failed.');
  process.exitCode = 1;
});

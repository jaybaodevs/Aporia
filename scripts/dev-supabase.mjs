import { spawn, spawnSync } from 'node:child_process';
import { loadLocalSupabaseEnv } from './local-supabase-env.mjs';

const { url, publishableKey } = loadLocalSupabaseEnv();
const env = {
  ...process.env,
  APORIA_CONTENT_SOURCE: 'supabase',
  APORIA_SUPABASE_URL: url,
  APORIA_SUPABASE_PUBLISHABLE_KEY: publishableKey,
};
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const build = spawnSync(npm, ['run', 'build'], { cwd: process.cwd(), env, stdio: 'inherit', shell: process.platform === 'win32' });
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

const server = spawn(process.execPath, ['scripts/serve.mjs'], {
  cwd: process.cwd(), env: { ...env, PORT: process.env.PORT ?? '4173' }, stdio: 'inherit',
});
const stopServer = () => { if (server.exitCode === null) server.kill('SIGINT'); };
process.on('SIGINT', stopServer);
process.on('SIGTERM', stopServer);
server.on('exit', (code) => process.exit(code ?? 0));

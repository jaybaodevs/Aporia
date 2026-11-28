import { spawn, spawnSync } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const previewEnvironment = {
  ...process.env,
  APORIA_CONTENT_SOURCE: 'static',
  APORIA_LOCAL_PROFILE_OVERRIDE: '1',
  APORIA_LOCAL_PROFILE_PATH: 'resources/content/friedrich-nietzsche-profile.json',
  APORIA_BUILD_OUTPUT_DIR: '.local-preview/dist',
};
const build = spawnSync(npm, ['run', 'build'], {
  cwd: process.cwd(),
  env: previewEnvironment,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

const port = process.env.PORT ?? '4176';
const server = spawn(process.execPath, ['scripts/serve.mjs'], {
  cwd: process.cwd(),
  env: { ...previewEnvironment, APORIA_SERVE_DIRECTORY: '.local-preview/dist', PORT: port },
  stdio: 'inherit',
});
const stopServer = () => { if (server.exitCode === null) server.kill('SIGINT'); };
process.on('SIGINT', stopServer);
process.on('SIGTERM', stopServer);
server.on('exit', (code) => process.exit(code ?? 0));

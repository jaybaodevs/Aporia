import { defineConfig } from '@playwright/test';

const testPort = process.env.APORIA_TEST_PORT ?? '4174';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:' + testPort,
    channel: 'msedge',
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node scripts/serve.mjs',
    url: 'http://127.0.0.1:' + testPort + '/',
    env: { PORT: testPort },
    reuseExistingServer: true,
    timeout: 10_000,
  },
});

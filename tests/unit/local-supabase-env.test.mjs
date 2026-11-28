import assert from 'node:assert/strict';
import test from 'node:test';
import { getLocalSupabaseStatusArgs, loadLocalSupabaseEnv, parseLocalSupabaseEnv } from '../../scripts/local-supabase-env.mjs';

test('uses the stack-compatible CLI flag to read local environment values', () => {
  assert.deepEqual(getLocalSupabaseStatusArgs(), ['status', '--env']);
});
test('reads status using the same Supabase home as the caller', () => {
  const env = { SUPABASE_HOME: 'C:/Users/johnp/.supabase' };
  let options;
  const values = loadLocalSupabaseEnv({
    env,
    executor: (_command, _args, receivedOptions) => {
      options = receivedOptions;
      return 'API_URL="http://127.0.0.1:54321"\nPUBLISHABLE_KEY="local-key"';
    },
  });

  assert.equal(options.env.SUPABASE_HOME, env.SUPABASE_HOME);
  assert.deepEqual(values, { url: 'http://127.0.0.1:54321', publishableKey: 'local-key' });
});

test('reads the local API URL and publishable key without exposing secret keys', () => {
  const parsed = parseLocalSupabaseEnv([
    'API_URL="http://127.0.0.1:55521"',
    'PUBLISHABLE_KEY="sb_publishable_local"',
    'SECRET_KEY="sb_secret_do_not_return"',
  ].join('\n'));

  assert.deepEqual(parsed, {
    url: 'http://127.0.0.1:55521',
    publishableKey: 'sb_publishable_local',
  });
  assert.equal(JSON.stringify(parsed).includes('sb_secret_do_not_return'), false);
});

test('parses indented dotenv assignments from Supabase status output', () => {
  assert.deepEqual(parseLocalSupabaseEnv([
    '  API_URL="http://127.0.0.1:54321"',
    '  PUBLISHABLE_KEY="local-publishable-key"',
  ].join('\n')), {
    url: 'http://127.0.0.1:54321',
    publishableKey: 'local-publishable-key',
  });
});

test('parses JSON environment output from current Supabase CLI without exposing the secret key', () => {
  const output = JSON.stringify({
    API_URL: 'http://127.0.0.1:23483',
    PUBLISHABLE_KEY: 'sb_publishable_local',
    SECRET_KEY: 'sb_secret_local_only',
  });
  const parsed = parseLocalSupabaseEnv(output);
  assert.deepEqual(parsed, { url:'http://127.0.0.1:23483', publishableKey:'sb_publishable_local' });
  assert.equal(JSON.stringify(parsed).includes('sb_secret_local_only'), false);
  assert.deepEqual(parseLocalSupabaseEnv(output, { includeServiceRoleKey:true }), {
    url:'http://127.0.0.1:23483', publishableKey:'sb_publishable_local', serviceRoleKey:'sb_secret_local_only',
  });
});

test('removes single quotes around exported values', () => {
  assert.deepEqual(parseLocalSupabaseEnv([
    "API_URL='http://127.0.0.1:23483'",
    "PUBLISHABLE_KEY='local-publishable-key'",
  ].join('\n')), {
    url: 'http://127.0.0.1:23483',
    publishableKey: 'local-publishable-key',
  });
});

test('supports the legacy anon key name while restricting URLs to loopback', () => {
  assert.deepEqual(parseLocalSupabaseEnv(
    'API_URL="http://127.0.0.1:55521"\nANON_KEY="legacy-public-key"',
  ), {
    url: 'http://127.0.0.1:55521',
    publishableKey: 'legacy-public-key',
  });

  assert.throws(
    () => parseLocalSupabaseEnv('API_URL="https://example.com"\nPUBLISHABLE_KEY="key"'),
    /loopback URL/,
  );
});

test('returns the local service key only when explicitly requested', () => {
  const output = [
    'API_URL="http://127.0.0.1:23483"',
    'PUBLISHABLE_KEY="local-publishable-key"',
    'SERVICE_ROLE_KEY="local-service-role-key"',
  ].join('\n');

  assert.deepEqual(parseLocalSupabaseEnv(output), {
    url: 'http://127.0.0.1:23483',
    publishableKey: 'local-publishable-key',
  });
  assert.deepEqual(parseLocalSupabaseEnv(output, { includeServiceRoleKey: true }), {
    url: 'http://127.0.0.1:23483',
    publishableKey: 'local-publishable-key',
    serviceRoleKey: 'local-service-role-key',
  });
});

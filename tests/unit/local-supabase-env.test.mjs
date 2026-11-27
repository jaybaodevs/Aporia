import assert from 'node:assert/strict';
import test from 'node:test';
import { parseLocalSupabaseEnv } from '../../scripts/local-supabase-env.mjs';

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

test('supports the legacy anon key name while restricting URLs to loopback', () => {
  assert.deepEqual(parseLocalSupabaseEnv(
    'API_URL="http://127.0.0.1:55521"\nANON_KEY="legacy-public-key"',
  ), {
    url: 'http://127.0.0.1:55521',
    publishableKey: 'legacy-public-key',
  });

  assert.throws(
    () => parseLocalSupabaseEnv('API_URL="https://example.com"\nPUBLISHABLE_KEY="key"'),
    /unlinked local Supabase stack/,
  );
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveBuildContentSource } from '../../scripts/build-content-source.mjs';

test('requires an explicit static mode or complete Supabase settings for builds', () => {
  assert.throws(() => resolveBuildContentSource({}), /must be explicitly configured/);
  assert.throws(() => resolveBuildContentSource({ APORIA_CONTENT_SOURCE: 'supabase' }), /require both/);
  assert.equal(resolveBuildContentSource({ APORIA_CONTENT_SOURCE: 'static' }), 'static');
  assert.equal(resolveBuildContentSource({ APORIA_SUPABASE_URL: 'https://project.supabase.co', APORIA_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' }), 'supabase');
});

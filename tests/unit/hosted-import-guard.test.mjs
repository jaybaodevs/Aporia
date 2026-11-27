import assert from 'node:assert/strict';
import test from 'node:test';
import { HOSTED_PROJECT_URL, validateHostedImportSettings } from '../../scripts/hosted-import-guard.mjs';

test('limits hosted import to the approved Aporia project and a publishable key', () => {
  assert.deepEqual(validateHostedImportSettings(HOSTED_PROJECT_URL, 'sb_publishable_example'), {
    url: HOSTED_PROJECT_URL,
    publishableKey: 'sb_publishable_example',
  });
  assert.throws(() => validateHostedImportSettings('http://127.0.0.1:55521', 'sb_publishable_example'), /approved Aporia project/);
  assert.throws(() => validateHostedImportSettings(HOSTED_PROJECT_URL, 'service_role-secret'), /publishable key/);
});

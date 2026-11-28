import assert from 'node:assert/strict';
import { loadLocalSupabaseEnv } from './local-supabase-env.mjs';
import { loadPublishedContent, publishedRoutePaths } from './published-content.mjs';
import { normalizeMigrationRecords } from './migrate-content-core.mjs';
import { readStaticContent } from './static-content-export.mjs';

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
  }
  return value;
}

const { url, publishableKey } = loadLocalSupabaseEnv();
const authored = await readStaticContent();
const expected = normalizeMigrationRecords(authored.entries, authored.featuredQuotes);
const published = await loadPublishedContent({ url, publishableKey });
const expectedEntries = expected.filter((record) => record.kind !== 'featured_quote');
const expectedQuotes = expected.filter((record) => record.kind === 'featured_quote');
const expectedKeys = expectedEntries.map((record) => record.kind + ':' + record.slug).sort();
const actualKeys = published.entries.map((entry) => entry.kind + ':' + entry.slug).sort();

assert.deepEqual(actualKeys, expectedKeys, 'Published library identities should match the authored static catalog.');
assert.deepEqual(publishedRoutePaths(published.entries).sort(), publishedRoutePaths(authored.entries).sort());
assert.deepEqual(canonical(published.featuredQuotes.map(({ kind, slug, ...payload }) => ({ slug, payload }))),
  canonical(expectedQuotes.map(({ slug, payload }) => ({ slug, payload }))));
for (const record of expectedEntries) {
  const actual = published.entries.find((entry) => entry.kind === record.kind && entry.slug === record.slug);
  const { kind: _kind, slug: _slug, ...payload } = actual;
  assert.deepEqual(canonical(payload), canonical(record.payload), 'Published content differs for ' + record.kind + ':' + record.slug);
}

console.log(JSON.stringify({
  routes: actualKeys.length,
  counts: Object.fromEntries(['philosopher', 'idea', 'work'].map((kind) => [
    kind,
    published.entries.filter((entry) => entry.kind === kind).length,
  ])),
  featuredQuotes: published.featuredQuotes.length,
}));

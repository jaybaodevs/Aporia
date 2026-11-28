import assert from 'node:assert/strict';
import test from 'node:test';
import {
  loadPublishedContent,
  publishedRoutePaths,
} from '../../scripts/published-content.mjs';

const entryPayload = {
  title: 'Published idea',
  summary: 'A careful introduction.',
  artwork: { kind: 'concept', src: '/images/ideas/ren.svg', alt: 'A calm illustration.', credit: 'Original artwork by Aporia.' },
  sections: [{ heading: 'Context', paragraphs: ['Published prose.'] }],
  sources: [{ label: 'Stanford Encyclopedia of Philosophy', href: 'https://plato.stanford.edu/entries/' }],
};
const quotePayload = {
  text: 'A careful saying.', speaker: 'A Philosopher', work: 'A Work', passage: 'I.1',
  translator: 'Translator', context: 'Context.', sourceHref: 'https://example.org/source',
  philosopherHref: '/philosophers/example-philosopher/',
  artwork: { kind: 'portrait', src: 'https://example.org/portrait.jpg', alt: 'Portrait.', creator: 'Artist', sourceTitle: 'Portrait', license: 'CC BY 4.0', licenseHref: 'https://creativecommons.org/licenses/by/4.0/' },
};


test('build_generates_routes_from_published_supabase_rows', async () => {
  const result = await loadPublishedContent({
    url: 'http://127.0.0.1:55521',
    publishableKey: 'public-test-key',
    fetchImpl: async (url, options) => {
      assert.match(String(url), /status=eq\.published/);
      assert.equal(options.headers.apikey, 'public-test-key');
      assert.equal(options.headers.Authorization, undefined);
      return new Response(JSON.stringify([{
        version_number: 1,
        status: 'published',
        payload: entryPayload,
        content_items: { kind: 'idea', slug: 'published-idea' },
      }]), { status: 200 });
    },
  });

  assert.equal(result.entries[0].kind, 'idea');
  assert.deepEqual(publishedRoutePaths(result.entries), ['/ideas/published-idea/']);
});

test('build_omits_drafts_and_archived_versions_even_if_a_response_contains_them', async () => {
  const result = await loadPublishedContent({
    url: 'http://127.0.0.1:55521',
    publishableKey: 'public-test-key',
    fetchImpl: async () => new Response(JSON.stringify([
      { version_number: 3, status: 'draft', payload: entryPayload, content_items: { kind: 'idea', slug: 'draft-only' } },
      { version_number: 2, status: 'archived', payload: entryPayload, content_items: { kind: 'idea', slug: 'archived-only' } },
      { version_number: 1, status: 'published', payload: entryPayload, content_items: { kind: 'idea', slug: 'public-entry' } },
    ]), { status: 200 }),
  });

  assert.deepEqual(result.entries.map((entry) => entry.slug), ['public-entry']);
});

test('build_rejects_invalid_published_payloads', async () => {
  await assert.rejects(loadPublishedContent({
    url: 'http://127.0.0.1:55521',
    publishableKey: 'public-test-key',
    fetchImpl: async () => new Response(JSON.stringify([{
      version_number: 1,
      status: 'published',
      payload: { ...entryPayload, artwork: { ...entryPayload.artwork, storageBucket: 'content-drafts', storagePath: 'private.jpg' } },
      content_items: { kind: 'idea', slug: 'invalid-public-entry' },
    }]), { status: 200 }),
  }), /invalid published content/i);
});

test('search_index_contains_published_entries_only', async () => {
  const result = await loadPublishedContent({
    url: 'http://127.0.0.1:55521',
    publishableKey: 'public-test-key',
    fetchImpl: async () => new Response(JSON.stringify([{
      version_number: 1,
      status: 'published',
      payload: entryPayload,
      content_items: { kind: 'idea', slug: 'searchable-public-entry' },
    }]), { status: 200 }),
  });

  assert.deepEqual(result.entries.map((entry) => entry.slug), ['searchable-public-entry']);
});

test('fails clearly when no published rows are available', async () => {
  await assert.rejects(loadPublishedContent({
    url: 'http://127.0.0.1:55521',
    publishableKey: 'public-test-key',
    fetchImpl: async () => new Response('[]', { status: 200 }),
  }), /no published content rows/i);
});

test('returns multiple published quotes in stable slug order', async () => {
  const result = await loadPublishedContent({ url: 'http://127.0.0.1:55521', publishableKey: 'public-test-key',
    fetchImpl: async () => new Response(JSON.stringify(['zeta', 'alpha'].map((slug) => ({
      version_number: 1, status: 'published', payload: quotePayload, content_items: { kind: 'featured_quote', slug },
    }))), { status: 200 }) });
  assert.deepEqual(result.featuredQuotes.map((quote) => quote.slug), ['alpha', 'zeta']);
});


test('includes safe PostgREST error details when published content request fails', async () => {
  await assert.rejects(loadPublishedContent({
    url: 'http://127.0.0.1:55521',
    publishableKey: 'public-test-key',
    fetchImpl: async () => new Response(JSON.stringify({
      code: 'PGRST205',
      message: "Could not find the table 'public.content_versions' in the schema cache",
      details: 'sensitive details are not included',
    }), { status: 404 }),
  }), (error) => {
    assert.match(error.message, /HTTP 404/);
    assert.match(error.message, /PGRST205/);
    assert.match(error.message, /public\.content_versions/);
    assert.doesNotMatch(error.message, /sensitive details/);
    return true;
  });
});

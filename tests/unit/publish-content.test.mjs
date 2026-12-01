import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createArtworkPromotion,
  createPublishedPayload,
  createPublicStorageUrl,
  validateDraftPayload,
} from '../../supabase/functions/_shared/publish-content-core.mjs';

const userId = '10000000-0000-4000-8000-000000000001';
const basePayload = {
  title: 'A careful idea',
  artwork: {
    kind: 'concept',
    src: '',
    alt: 'A stone arch',
    credit: 'Original conceptual artwork by Aporia.',
    storageBucket: 'content-drafts',
    storagePath: `drafts/${userId}/careful-idea/asset-123.webp`,
  },
};

test('creates a deterministic promotion for a referenced draft image', () => {
  assert.deepEqual(createArtworkPromotion({
    userId,
    kind: 'idea',
    slug: 'careful-idea',
    versionNumber: 3,
    payload: basePayload,
  }), {
    sourceBucket: 'content-drafts',
    sourcePath: `drafts/${userId}/careful-idea/asset-123.webp`,
    destinationBucket: 'content-published',
    destinationPath: 'published/idea/careful-idea/v3.webp',
    artwork: basePayload.artwork,
  });
});

test('does not promote artwork that already has a public or authored source', () => {
  assert.equal(createArtworkPromotion({
    userId,
    kind: 'idea',
    slug: 'careful-idea',
    versionNumber: 3,
    payload: { artwork: { src: 'https://images.example.test/arch.jpg' } },
  }), null);
});

test('rejects a private path outside the authenticated owner and item folder', () => {
  assert.throws(() => createArtworkPromotion({
    userId,
    kind: 'idea',
    slug: 'careful-idea',
    versionNumber: 3,
    payload: {
      artwork: {
        ...basePayload.artwork,
        storagePath: 'drafts/20000000-0000-4000-8000-000000000002/careful-idea/asset.webp',
      },
    },
  }), /Invalid draft artwork reference/);
});

test('produces a public snapshot without private storage metadata', () => {
  const published = createPublishedPayload(basePayload, 'https://project.supabase.co/storage/v1/object/public/content-published/published/idea/careful-idea/v3.webp');

  assert.equal(published.artwork.src, 'https://project.supabase.co/storage/v1/object/public/content-published/published/idea/careful-idea/v3.webp');
  assert.equal('storagePath' in published.artwork, false);
  assert.equal('storageBucket' in published.artwork, false);
  assert.equal(published.artwork.credit, basePayload.artwork.credit);
  assert.equal(basePayload.artwork.src, '');
  assert.throws(() => createPublishedPayload(basePayload, 'http://untrusted.example.test/media.jpg'), /A public URL is required/);
});

test('builds the public media URL from the Edge Function request origin', () => {
  assert.equal(
    createPublicStorageUrl('http://127.0.0.1:55521/functions/v1/publish-content', 'content-published', 'published/idea/careful idea/v3.webp'),
    'http://127.0.0.1:55521/storage/v1/object/public/content-published/published/idea/careful%20idea/v3.webp',
  );
});

test('validates cited work reading metadata and rejects unresolved source references', () => {
  const work = {
    title: 'A sample work',
    summary: 'A sourced editorial introduction.',
    artwork: { kind: 'cover', src: '/images/works/sample.svg', alt: 'An original book cover.', credit: 'Original artwork by Aporia.' },
    sections: [{ heading: 'Argument', paragraphs: ['A claim.'], paragraphCitations: [[{ sourceId: 'primary' }]] }],
    sources: [{ id: 'primary', label: 'The primary text', href: 'https://example.org/text' }],
    author: 'A philosopher',
    originalTitle: 'Original title',
    compositionDate: 'Ancient period',
    translator: 'A translator',
    readingHref: 'https://example.org/edition',
    readingLabel: 'Read the edition',
    rightsNote: 'Rights depend on jurisdiction.',
    editorialClassification: 'Philosophical dialogue',
    editionNote: 'Translation note.',
    structure: [{ label: 'Part I', description: 'Opening movement.', citations: [{ sourceId: 'primary' }] }],
    readerCompanion: {
      approach: 'Read the argument slowly.',
      guideposts: [{ label: 'Voice', explanation: 'Track the speaker.', citations: [{ sourceId: 'primary' }] }],
      questions: [{ question: 'What follows?', whyItMatters: 'It tests the premise.', citations: [{ sourceId: 'primary' }] }],
    },
    relatedEntries: [{ targetKind: 'idea', targetSlug: 'an-idea', targetTitle: 'An idea', relation: 'develops', note: 'A documented relation.', citations: [{ sourceId: 'primary' }] }],
  };
  assert.deepEqual(validateDraftPayload('work', 'sample-work', work), []);
  const unresolved = structuredClone(work);
  unresolved.readerCompanion.guideposts[0].citations[0].sourceId = 'not-in-sources';
  assert.ok(validateDraftPayload('work', 'sample-work', unresolved).some((issue) => issue.endsWith('.sourceId')));
});

test('rejects incomplete or unsafe content before publication', () => {
  assert.ok(validateDraftPayload('idea', 'careful-idea', {
    title: 'A careful idea',
    summary: 'Summary',
    artwork: { kind: 'concept', src: 'javascript:alert(1)', alt: 'A stone arch', credit: 'Aporia' },
    sections: [{ heading: 'Context', paragraphs: ['A paragraph.'] }],
    sources: [{ label: 'Source', href: 'http://example.test' }],
  }).length >= 2);
});

test('returns validation issues for malformed cited Idea sections instead of throwing', () => {
  const malformed = {
    ...basePayload,
    summary: 'A sourced Idea with a malformed section.',
    sections: [{ heading: 'Definition', paragraphCitations: [[]] }],
    sources: [{ id: 'source', label: 'Reference', href: 'https://example.test/reference' }],
  };
  assert.doesNotThrow(() => validateDraftPayload('idea', 'careful-idea', malformed));
  assert.ok(validateDraftPayload('idea', 'careful-idea', malformed).length > 0);
});

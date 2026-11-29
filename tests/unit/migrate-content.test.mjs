import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeMigrationRecords, normalizeExpandedProfileRecords, migrationAction, planHostedImport, planIdeaDraftSync, mergeExpandedProfiles } from '../../scripts/migrate-content-core.mjs';

const idea = {
  kind: 'idea', slug: 'ren', title: 'Ren', summary: 'A relational ethical ideal.',
  artwork: { kind: 'concept', src: '/images/ideas/ren.svg', alt: 'A gentle circle.', credit: 'Original conceptual artwork by Aporia.' },
  sections: [{ heading: 'Context', paragraphs: ['A published paragraph.'] }],
  sources: [{ label: 'Stanford Encyclopedia of Philosophy', href: 'https://plato.stanford.edu/entries/confucius/' }],
};
const quote = {
  slug: 'socrates-apology',
  text: 'The unexamined life is not worth living.', speaker: 'Socrates, as represented by Plato',
  work: 'Platoâ€™s Apology', passage: '38a', translator: 'Benjamin Jowett', context: 'A contextual account.',
  sourceHref: 'https://www.gutenberg.org/ebooks/1656',
  philosopherHref: '/philosophers/socrates/',
  artwork: { kind: 'portrait', src: '/images/socrates-bust.jpg', alt: 'A marble bust.', creator: 'Photographer', sourceTitle: 'Bust', license: 'CC BY 4.0', licenseHref: 'https://creativecommons.org/licenses/by/4.0/' },
};

test('preserves stable kind and slug identities while moving entry fields into payloads', () => {
  const [record] = normalizeMigrationRecords([idea], [quote]);
  assert.equal(record.kind, 'idea');
  assert.equal(record.slug, 'ren');
  assert.equal(record.payload.title, 'Ren');
  assert.equal('kind' in record.payload, false);
  assert.equal('slug' in record.payload, false);
});
test('imports the featured quote context and source as a separate typed record', () => {
  const records = normalizeMigrationRecords([idea], [quote]);
  const quoteRecord = records.find((record) => record.kind === 'featured_quote');
  assert.equal(quoteRecord.payload.context, 'A contextual account.');
  assert.equal(quoteRecord.payload.sourceHref, 'https://www.gutenberg.org/ebooks/1656');
});

test('does not create a duplicate version when identical published content exists', () => {
  assert.equal(migrationAction({ status: 'published', payload: idea }, idea), 'skip');
  assert.equal(migrationAction({ status: 'draft', payload: idea }, idea), 'publish_existing_draft');
  assert.equal(migrationAction({ status: 'published', payload: { ...idea, summary: 'Older text.' } }, idea), 'save_new_draft');
});

test('refuses hosted import when it would replace dashboard-edited published content', () => {
  const edited = { status: 'published', payload: { ...idea, title: 'Dashboard edit' } };
  assert.deepEqual(planHostedImport(idea, [edited]), { action: 'conflict' });
});

test('allows an explicitly approved profile replacement while retaining the prior published version', () => {
  const published = { status: 'published', payload: { ...idea, title: 'Existing published content' } };
  assert.deepEqual(planHostedImport(idea, [published], { replacePublished: true }), { action: 'save_new_draft' });
});

test('does not replace a differing hosted draft even when published profile replacement is approved', () => {
  const versions = [
    { status: 'published', payload: { ...idea, title: 'Existing published content' } },
    { status: 'draft', payload: { ...idea, title: 'Owner draft in progress' } },
  ];
  assert.deepEqual(planHostedImport(idea, versions, { replacePublished: true }), { action: 'conflict' });
});

test('refuses hosted import when an existing unpublished draft differs from the source', () => {
  const edited = { ...idea, status: 'draft', payload: { ...idea, title: 'Dashboard draft' } };
  assert.deepEqual(planHostedImport(idea, [edited]), { action: 'conflict' });
});

test('skips identical hosted publishes and resumes an identical interrupted draft', () => {
  assert.deepEqual(planHostedImport(idea, [{ status: 'published', payload: idea }]), { action: 'skip' });
  assert.deepEqual(planHostedImport(idea, [{ status: 'draft', payload: idea }]), { action: 'publish_existing_draft' });
  assert.deepEqual(planHostedImport(idea, []), { action: 'save_new_draft' });
});

test('batch publication refuses to create new drafts when an approved draft is missing', () => {
  const olderPublished = { status: 'published', payload: { ...idea, summary: 'Earlier summary.' } };
  assert.deepEqual(planHostedImport(idea, [olderPublished], { replacePublished: true, requireExistingDraft: true }), { action: 'conflict' });
  assert.deepEqual(planHostedImport(idea, [], { replacePublished: true, requireExistingDraft: true }), { action: 'conflict' });
  assert.deepEqual(planHostedImport(idea, [{ status: 'draft', payload: { ...idea, title: 'Unapproved edit' } }], { replacePublished: true, requireExistingDraft: true }), { action: 'conflict' });
  assert.deepEqual(planHostedImport(idea, [{ status: 'published', payload: idea }, { status: 'draft', payload: { ...idea, title: 'Unapproved edit' } }], { replacePublished: true, requireExistingDraft: true }), { action: 'conflict' });
  assert.deepEqual(planHostedImport(idea, [{ status: 'published', payload: idea }], { replacePublished: true, requireExistingDraft: true }), { action: 'skip' });
});

test('plans Idea draft sync without replacing published content or owner drafts', () => {
  assert.deepEqual(planIdeaDraftSync(idea, []), { action: 'save_new_draft' });
  assert.deepEqual(planIdeaDraftSync(idea, [{ status: 'published', payload: { ...idea, summary: 'Existing published summary.' } }]), { action: 'save_new_draft' });
  assert.deepEqual(planIdeaDraftSync(idea, [{ status: 'published', payload: idea }]), { action: 'skip' });
  assert.deepEqual(planIdeaDraftSync(idea, [{ status: 'draft', payload: idea }]), { action: 'skip' });
  assert.deepEqual(planIdeaDraftSync(idea, [{ status: 'draft', payload: { ...idea, title: 'Owner draft in progress' } }]), { action: 'conflict' });
  assert.deepEqual(planIdeaDraftSync(idea, [
    { status: 'draft', payload: { ...idea, title: 'Owner draft in progress' } },
    { status: 'published', payload: idea },
  ]), { action: 'conflict' });
});

test('replaces catalog philosopher content with the authored expanded payloads', () => {
  const original = {
    kind: 'philosopher', slug: 'socrates', title: 'Socrates', summary: 'Short original profile.',
    artwork: { kind: 'portrait', src: '/images/socrates.jpg', alt: 'A bust.', creator: 'Artist', sourceTitle: 'Bust', license: 'Public domain', licenseHref: 'https://example.org/license' },
    lifespan: '470â€“399 BCE', sections: [{ heading: 'Old', paragraphs: ['Old prose.'] }], sources: [{ id: 'sep-socrates', label: 'SEP', href: 'https://plato.stanford.edu/entries/socrates/' }],
  };
  const expanded = {
    kind: 'philosopher', slug: 'socrates', payload: {
      ...original, title: 'Socrates', sections: [{ heading: 'The expanded life', paragraphs: ['Sourced new prose.'], paragraphCitations: [[{ sourceId: 'sep-socrates' }]] }],
      editorialDepth: 'standard', timeline: [{ date: '399 BCE', datePrecision: 'exact', description: 'Trial and execution.', citations: [{ sourceId: 'sep-socrates' }] }],
    },
  };

  const result = mergeExpandedProfiles([original], [expanded]);

  assert.equal(result.length, 1);
  assert.equal(result[0].summary, original.summary);
  assert.equal(result[0].sections[0].heading, 'The expanded life');
  assert.equal(result[0].timeline[0].date, '399 BCE');
  assert.deepEqual(result[0].sections[0].paragraphCitations[0][0], { sourceId: 'sep-socrates' });

  const imported = normalizeMigrationRecords(result, [quote]);
  const importedSocrates = imported.find((record) => record.kind === 'philosopher' && record.slug === 'socrates');
  assert.equal(importedSocrates.payload.editorialDepth, 'standard');
  assert.equal(importedSocrates.payload.timeline[0].date, '399 BCE');

  const focusedImport = normalizeExpandedProfileRecords([expanded]);
  assert.equal(focusedImport.length, 1);
  assert.equal(focusedImport[0].slug, 'socrates');
  assert.equal(focusedImport[0].payload.sections[0].heading, 'The expanded life');
});

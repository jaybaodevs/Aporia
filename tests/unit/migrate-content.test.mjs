import assert from 'node:assert/strict';
import test from 'node:test';
import * as migrationCore from '../../scripts/migrate-content-core.mjs';
import { normalizeMigrationRecords, normalizeExpandedProfileRecords, migrationAction, planHostedImport, planIdeaDraftSync, planWorkDraftSync, selectExpandedWorkRecords, mergeExpandedProfiles } from '../../scripts/migrate-content-core.mjs';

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
const workRecord = {
  kind: 'work', slug: 'thus-spoke-zarathustra',
  payload: { title: 'Thus Spoke Zarathustra', summary: 'An expanded reading companion.', sections: [{ heading: 'A section', paragraphs: ['An original article paragraph.'] }] },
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
test('selects only exactly the expanded work slugs from normalized migration records', () => {
  const records = [
    workRecord,
    { kind: 'work', slug: 'analects', payload: { title: 'The Analects' } },
    { kind: 'idea', slug: 'ren', payload: { title: 'Ren' } },
  ];
  assert.deepEqual(
    selectExpandedWorkRecords(records, ['analects', 'thus-spoke-zarathustra']),
    [records[1], records[0]],
  );
});
test('expanded work draft selection rejects duplicate or missing identities', () => {
  assert.throws(() => selectExpandedWorkRecords([workRecord, workRecord], ['thus-spoke-zarathustra']), /duplicate/i);
  assert.throws(() => selectExpandedWorkRecords([workRecord], ['analects']), /missing/i);
  assert.throws(() => selectExpandedWorkRecords([workRecord], ['thus-spoke-zarathustra', 'unknown']), /missing/i);
});

test('selects authored profile, Idea, and work expansions in stable order', () => {
  assert.equal(typeof migrationCore.selectAuthoredExpansionRecords, 'function');
  if (typeof migrationCore.selectAuthoredExpansionRecords !== 'function') return;
  const profile = { kind: 'philosopher', slug: 'socrates', payload: { title: 'Socrates' } };
  const selectedIdea = { kind: 'idea', slug: 'ren', payload: { title: 'Ren' } };
  const selectedWork = { kind: 'work', slug: 'analects', payload: { title: 'The Analects' } };
  const manifest = [
    { kind: 'philosopher', slug: profile.slug },
    { kind: 'idea', slug: selectedIdea.slug },
    { kind: 'work', slug: selectedWork.slug },
  ];
  assert.deepEqual(
    migrationCore.selectAuthoredExpansionRecords({ profiles: [profile], ideas: [selectedIdea], works: [selectedWork], manifest }),
    [profile, selectedIdea, selectedWork],
  );
});

test('authored expansion selection rejects empty groups and duplicate identities', () => {
  assert.equal(typeof migrationCore.selectAuthoredExpansionRecords, 'function');
  if (typeof migrationCore.selectAuthoredExpansionRecords !== 'function') return;
  const profile = { kind: 'philosopher', slug: 'socrates', payload: { title: 'Socrates' } };
  const selectedIdea = { kind: 'idea', slug: 'ren', payload: { title: 'Ren' } };
  const selectedWork = { kind: 'work', slug: 'analects', payload: { title: 'The Analects' } };
  const manifest = [
    { kind: 'philosopher', slug: profile.slug },
    { kind: 'idea', slug: selectedIdea.slug },
    { kind: 'work', slug: selectedWork.slug },
  ];
  assert.throws(() => migrationCore.selectAuthoredExpansionRecords({ profiles: [], ideas: [selectedIdea], works: [selectedWork], manifest }), /empty/i);
  assert.throws(() => migrationCore.selectAuthoredExpansionRecords({ profiles: [profile, profile], ideas: [selectedIdea], works: [selectedWork], manifest }), /duplicate/i);
});

test('authored publication selection includes only explicitly manifested changed identities', () => {
  const socrates = { kind: 'philosopher', slug: 'socrates', payload: { title: 'Socrates' } };
  const aristotle = { kind: 'philosopher', slug: 'aristotle', payload: { title: 'Aristotle' } };
  const renRecord = { kind: 'idea', slug: 'ren', payload: { title: 'Ren' } };
  const nihilism = { kind: 'idea', slug: 'nihilism', payload: { title: 'Nihilism' } };
  const analects = { kind: 'work', slug: 'analects', payload: { title: 'The Analects' } };
  const apology = { kind: 'work', slug: 'apology', payload: { title: 'Apology' } };
  const manifest = [
    { kind: 'philosopher', slug: 'aristotle' },
    { kind: 'idea', slug: 'nihilism' },
    { kind: 'work', slug: 'apology' },
  ];
  assert.deepEqual(migrationCore.selectAuthoredExpansionRecords({
    profiles: [socrates, aristotle], ideas: [renRecord, nihilism], works: [analects, apology], manifest,
  }), [aristotle, nihilism, apology]);
  assert.throws(() => migrationCore.selectAuthoredExpansionRecords({
    profiles: [socrates, aristotle], ideas: [renRecord, nihilism], works: [analects, apology], manifest: [],
  }), /manifest.*empty/i);
  assert.throws(() => migrationCore.selectAuthoredExpansionRecords({
    profiles: [socrates, aristotle], ideas: [renRecord, nihilism], works: [analects, apology],
    manifest: [{ kind: 'work', slug: 'missing' }],
  }), /missing expansion/i);
  assert.throws(() => migrationCore.selectAuthoredExpansionRecords({
    profiles: [socrates, aristotle], ideas: [renRecord, nihilism], works: [analects, apology],
    manifest: [{ kind: 'idea', slug: 'nihilism' }, { kind: 'idea', slug: 'nihilism' }],
  }), /duplicate identity/i);
});

test('verifies a matching Published payload only when no draft remains', () => {
  assert.equal(typeof migrationCore.verifyPublishedPayload, 'function');
  if (typeof migrationCore.verifyPublishedPayload !== 'function') return;
  assert.equal(migrationCore.verifyPublishedPayload(idea, [
    { status: 'published', payload: idea },
    { status: 'archived', payload: { ...idea, title: 'Earlier title' } },
  ]), true);
  assert.equal(migrationCore.verifyPublishedPayload(idea, [{ status: 'published', payload: { ...idea, title: 'Stale' } }]), false);
  assert.equal(migrationCore.verifyPublishedPayload(idea, [
    { status: 'published', payload: idea },
    { status: 'published', payload: { ...idea, title: 'Conflicting current version' } },
  ]), false);
  assert.equal(migrationCore.verifyPublishedPayload(idea, []), false);
  assert.equal(migrationCore.verifyPublishedPayload(idea, [{ status: 'draft', payload: idea }]), false);
  assert.equal(migrationCore.verifyPublishedPayload(idea, [
    { status: 'published', payload: idea },
    { status: 'draft', payload: { ...idea, title: 'Pending update' } },
  ]), false);
});

test('plans authored publication without preserving a pending draft', () => {
  assert.equal(typeof migrationCore.planAuthoredExpansionPublish, 'function');
  if (typeof migrationCore.planAuthoredExpansionPublish !== 'function') return;
  assert.deepEqual(migrationCore.planAuthoredExpansionPublish(idea, []), { action: 'save_new_draft' });
  assert.deepEqual(migrationCore.planAuthoredExpansionPublish(idea, [{ status: 'published', payload: idea }]), { action: 'skip' });
  assert.deepEqual(migrationCore.planAuthoredExpansionPublish(idea, [
    { status: 'published', payload: idea },
    { status: 'draft', payload: idea },
  ]), { action: 'publish_existing_draft' });
  assert.deepEqual(migrationCore.planAuthoredExpansionPublish(idea, [
    { status: 'published', payload: idea },
    { status: 'draft', payload: { ...idea, title: 'Different owner draft' } },
  ]), { action: 'conflict' });
  assert.deepEqual(migrationCore.planAuthoredExpansionPublish(idea, [
    { status: 'published', payload: { ...idea, title: 'Older published text' } },
  ]), { action: 'save_new_draft' });
  assert.deepEqual(migrationCore.planAuthoredExpansionPublish(idea, [
    { status: 'draft', payload: idea },
    { status: 'draft', payload: idea },
  ]), { action: 'conflict' });
  assert.deepEqual(migrationCore.planAuthoredExpansionPublish(idea, [
    { status: 'published', payload: idea },
    { status: 'published', payload: { ...idea, title: 'Duplicate active publication' } },
    { status: 'draft', payload: idea },
  ]), { action: 'conflict' });
});
test('plans work draft saves without replacing an existing owner draft or published version', () => {
  assert.deepEqual(planWorkDraftSync(workRecord.payload, []), { action: 'save_new_draft' });
  assert.deepEqual(planWorkDraftSync(workRecord.payload, [{ status: 'published', payload: workRecord.payload }]), { action: 'skip' });
  assert.deepEqual(planWorkDraftSync(workRecord.payload, [{ status: 'published', payload: { ...workRecord.payload, title: 'Older title' } }]), { action: 'save_new_draft' });
  assert.deepEqual(planWorkDraftSync(workRecord.payload, [{ status: 'draft', payload: workRecord.payload }]), { action: 'skip' });
  assert.deepEqual(planWorkDraftSync(workRecord.payload, [{ status: 'draft', payload: { ...workRecord.payload, title: 'Owner-edited draft' } }]), { action: 'conflict' });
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

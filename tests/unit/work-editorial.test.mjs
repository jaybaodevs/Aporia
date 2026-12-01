import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateWorkEditorialRecords } from '../../scripts/work-editorial-core.mjs';

const fixture = {
  slug: 'sample-work',
  editorialClassification: 'Ancient dialogue',
  sources: [{ id: 'primary', label: 'Primary text', href: 'https://example.org/text' }],
  sections: [
    { heading: 'Argument', paragraphs: [{ text: 'An original explanation.', citations: [{ sourceId: 'primary', locator: '12a' }] }] },
    { heading: 'Context', paragraphs: [{ text: 'A second sourced paragraph.', citations: [{ sourceId: 'primary' }] }] },
  ],
  structure: [{ label: 'Opening', description: 'The argument begins.', citations: [{ sourceId: 'primary' }] }],
  readerCompanion: {
    approach: 'Read slowly.',
    guideposts: [{ label: 'Voice', explanation: 'Track who is speaking.', citations: [{ sourceId: 'primary' }] }],
    questions: [{ question: 'What is at stake?', whyItMatters: 'It guides interpretation.', citations: [{ sourceId: 'primary' }] }],
  },
  relatedEntries: [{ targetKind: 'idea', targetSlug: 'sample-idea', targetTitle: 'Sample idea', relation: 'develops', note: 'A documented link.', citations: [{ sourceId: 'primary' }] }],
  editionNote: 'This is an older translation.',
};

test('validates cited work editorial records against the existing catalog', () => {
  assert.deepEqual(validateWorkEditorialRecords([fixture], ['sample-work'], ['idea:sample-idea']), []);
});

test('rejects duplicate, unknown, and unresolved source or related-entry references', () => {
  assert.ok(validateWorkEditorialRecords([fixture, fixture], ['sample-work'], ['idea:sample-idea']).some((issue) => issue.code === 'slug.duplicate'));
  const bad = structuredClone(fixture);
  bad.sections[0].paragraphs[0].citations[0].sourceId = 'missing';
  bad.relatedEntries[0].targetSlug = 'missing';
  const issues = validateWorkEditorialRecords([bad], ['sample-work'], ['idea:sample-idea']);
  assert.ok(issues.some((issue) => issue.code === 'citations.source_missing'));
  assert.ok(issues.some((issue) => issue.code === 'relationship.target_missing'));
});

test('the authored expansion data validates against all 30 existing work slugs', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const workSlugs = [
    'thus-spoke-zarathustra', 'analects', 'apology', 'republic', 'symposium', 'nicomachean-ethics', 'poetics', 'enchiridion', 'meditations',
    'confessions-augustine', 'city-of-god-volume-one', 'daodejing', 'sayings-of-mencius', 'dhammapada', 'bhagavad-gita-song-celestial',
    'upanishads-sacred-books-east', 'discourse-on-method', 'ethics-spinoza', 'enquiry-human-understanding', 'critique-of-pure-reason',
    'a-vindication-of-the-rights-of-woman', 'utilitarianism-mill', 'on-liberty', 'souls-of-black-folk', 'leviathan', 'second-treatise-of-government',
    'social-contract-rousseau', 'communist-manifesto', 'on-the-duty-of-civil-disobedience', 'beyond-good-and-evil',
  ];
  const references = ['philosopher:friedrich-nietzsche', 'philosopher:confucius', 'philosopher:plato', 'philosopher:aristotle', 'idea:nihilism', 'idea:ren',
    'idea:socratic-questioning', 'idea:platonic-forms', 'idea:eudaimonia', 'work:nicomachean-ethics',
    'idea:virtue-ethics', 'work:beyond-good-and-evil', 'work:sayings-of-mencius', 'work:republic', 'work:symposium'];
  references.push('philosopher:epictetus', 'philosopher:marcus-aurelius', 'idea:stoicism', 'work:enchiridion', 'philosopher:augustine-of-hippo', 'work:city-of-god-volume-one', 'philosopher:laozi', 'philosopher:mencius');
  references.push('philosopher:john-stuart-mill', 'idea:utilitarianism', 'work:utilitarianism-mill', 'philosopher:w-e-b-du-bois', 'idea:double-consciousness');
  references.push('philosopher:thomas-hobbes', 'philosopher:john-locke', 'philosopher:jean-jacques-rousseau', 'idea:social-contract', 'work:leviathan', 'work:second-treatise-of-government', 'work:social-contract-rousseau');
  references.push('philosopher:karl-marx', 'philosopher:henry-david-thoreau', 'work:communist-manifesto', 'work:on-the-duty-of-civil-disobedience', 'work:thus-spoke-zarathustra');
  assert.ok(Array.isArray(records));
  assert.deepEqual(validateWorkEditorialRecords(records, workSlugs, references), []);
});

test('batch two contains substantive sourced expansions for Republic, Symposium, and Nicomachean Ethics', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const batch = records.filter((record) => ['republic', 'symposium', 'nicomachean-ethics'].includes(record.slug));
  assert.deepEqual(batch.map((record) => record.slug), ['republic', 'symposium', 'nicomachean-ethics']);

  for (const record of batch) {
    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(/\s+/u).filter(Boolean).length, 0), 0);
    assert.ok(words >= 5000, `${record.slug} has ${words} substantive words`);
    assert.ok(record.sources.some((source) => /classics\.mit\.edu/u.test(source.href)), `${record.slug} has a primary text source`);
    assert.ok(record.sources.some((source) => /plato\.stanford\.edu/u.test(source.href)), `${record.slug} has a scholarly source`);
    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), `${record.slug} prose is cited paragraph by paragraph`);
  }
});

test('Poetics expansion reaches the depth threshold with paragraph-level primary and scholarly citations', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const record = records.find((entry) => entry.slug === 'poetics');
  assert.ok(record, 'Poetics expansion exists');
  const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((subtotal, paragraph) => subtotal + paragraph.text.trim().split(/\s+/u).filter(Boolean).length, 0), 0);
  assert.ok(words >= 5000, `poetics has ${words} substantive words`);
  assert.ok(record.sources.some((source) => /classics\.mit\.edu/u.test(source.href)), 'primary text source exists');
  assert.ok(record.sources.some((source) => /plato\.stanford\.edu/u.test(source.href)), 'scholarly source exists');
  assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), 'each prose paragraph is cited');
});

test('batch three contains substantive cited expansions for Enchiridion and Meditations', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const batch = records.filter((record) => ['enchiridion', 'meditations'].includes(record.slug));
  assert.deepEqual(batch.map((record) => record.slug), ['enchiridion', 'meditations']);

  for (const record of batch) {
    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(/\s+/u).filter(Boolean).length, 0), 0);
    assert.ok(words >= 5000, `${record.slug} has ${words} substantive words`);
    assert.ok(record.sources.some((source) => /plato\.stanford\.edu/u.test(source.href)), `${record.slug} has a scholarly source`);
    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), `${record.slug} prose is cited paragraph by paragraph`);
  }
});

test('batch four contains substantive cited expansions for Confessions, City of God, and the Daodejing', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const batch = records.filter((record) => ['confessions-augustine', 'city-of-god-volume-one', 'daodejing'].includes(record.slug));
  assert.deepEqual(batch.map((record) => record.slug), ['confessions-augustine', 'city-of-god-volume-one', 'daodejing']);

  for (const record of batch) {
    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(/\s+/u).filter(Boolean).length, 0), 0);
    assert.ok(words >= 5000, `${record.slug} has ${words} substantive words`);
    assert.ok(record.sources.some((source) => /plato\.stanford\.edu/u.test(source.href)), `${record.slug} has a scholarly source`);
    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), `${record.slug} prose is cited paragraph by paragraph`);
  }
});

test('batch five contains substantive cited expansions for Mencius, the Dhammapada, and the Bhagavad Gita', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const batch = records.filter((record) => ['sayings-of-mencius', 'dhammapada', 'bhagavad-gita-song-celestial'].includes(record.slug));
  assert.deepEqual(batch.map((record) => record.slug), ['sayings-of-mencius', 'dhammapada', 'bhagavad-gita-song-celestial']);

  for (const record of batch) {
    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(/\s+/u).filter(Boolean).length, 0), 0);
    assert.ok(words >= 5000, `${record.slug} has ${words} substantive words`);
    assert.ok(record.sources.some((source) => /plato\.stanford\.edu|iep\.utm\.edu/u.test(source.href)), `${record.slug} has a scholarly source`);
    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), `${record.slug} prose is cited paragraph by paragraph`);
  }
});

test('batch six contains substantive cited expansions for the Upanishads selection, Descartes, and Spinoza', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const batch = records.filter((record) => ['upanishads-sacred-books-east', 'discourse-on-method', 'ethics-spinoza'].includes(record.slug));
  assert.deepEqual(batch.map((record) => record.slug), ['upanishads-sacred-books-east', 'discourse-on-method', 'ethics-spinoza']);

  for (const record of batch) {
    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(/\s+/u).filter(Boolean).length, 0), 0);
    assert.ok(words >= 5000, `${record.slug} has ${words} substantive words`);
    assert.ok(record.sources.some((source) => /gutenberg\.org/u.test(source.href)), `${record.slug} has a primary text source`);
    assert.ok(record.sources.some((source) => /plato\.stanford\.edu|iep\.utm\.edu/u.test(source.href)), `${record.slug} has a scholarly source`);
    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), `${record.slug} prose is cited paragraph by paragraph`);
  }
});

test('batch seven contains substantive cited expansions for Hume, Kant, and Wollstonecraft', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const batch = records.filter((record) => ['enquiry-human-understanding', 'critique-of-pure-reason', 'a-vindication-of-the-rights-of-woman'].includes(record.slug));
  assert.deepEqual(batch.map((record) => record.slug), ['enquiry-human-understanding', 'critique-of-pure-reason', 'a-vindication-of-the-rights-of-woman']);

  for (const record of batch) {
    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(/\s+/u).filter(Boolean).length, 0), 0);
    assert.ok(words >= 5000, `${record.slug} has ${words} substantive words`);
    assert.ok(record.sources.some((source) => /gutenberg\.org/u.test(source.href)), `${record.slug} has a primary text source`);
    assert.ok(record.sources.some((source) => /plato\.stanford\.edu/u.test(source.href)), `${record.slug} has a scholarly source`);
    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), `${record.slug} prose is cited paragraph by paragraph`);
  }
});

test('batch eight contains substantive cited expansions for Mill and Du Bois', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const batch = records.filter((record) => ['utilitarianism-mill', 'on-liberty', 'souls-of-black-folk'].includes(record.slug));
  assert.deepEqual(batch.map((record) => record.slug), ['utilitarianism-mill', 'on-liberty', 'souls-of-black-folk']);

  for (const record of batch) {
    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(' ').filter(Boolean).length, 0), 0);
    assert.ok(words >= 5000, record.slug + ' has ' + words + ' substantive words');
    assert.ok(record.sources.some((source) => source.href.includes('gutenberg.org')), record.slug + ' has a primary text source');
    assert.ok(record.sources.some((source) => source.href.includes('plato.stanford.edu') || source.href.includes('iep.utm.edu')), record.slug + ' has a scholarly source');
    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), record.slug + ' prose is cited paragraph by paragraph');
  }
});

test('batch nine contains substantive cited expansions for Hobbes, Locke, and Rousseau', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const batch = records.filter((record) => ['leviathan', 'second-treatise-of-government', 'social-contract-rousseau'].includes(record.slug));
  assert.deepEqual(batch.map((record) => record.slug), ['leviathan', 'second-treatise-of-government', 'social-contract-rousseau']);

  for (const record of batch) {
    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(' ').filter(Boolean).length, 0), 0);
    assert.ok(words >= 5000, record.slug + ' has ' + words + ' substantive words');
    assert.ok(record.sources.some((source) => source.href.includes('gutenberg.org')), record.slug + ' has a primary text source');
    assert.ok(record.sources.some((source) => source.href.includes('plato.stanford.edu')), record.slug + ' has a scholarly source');
    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), record.slug + ' prose is cited paragraph by paragraph');
  }
});

test('batch ten contains substantive cited expansions for Marx and Engels, Thoreau, and Nietzsche', async () => {
  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));
  const batch = records.filter((record) => ['communist-manifesto', 'on-the-duty-of-civil-disobedience', 'beyond-good-and-evil'].includes(record.slug));
  assert.deepEqual(batch.map((record) => record.slug), ['communist-manifesto', 'on-the-duty-of-civil-disobedience', 'beyond-good-and-evil']);

  const scholarlyDomains = {
    'communist-manifesto': /plato\.stanford\.edu\/entries\/marx/u,
    'on-the-duty-of-civil-disobedience': /plato\.stanford\.edu\/entries\/civil-disobedience/u,
    'beyond-good-and-evil': /plato\.stanford\.edu\/entries\/nietzsche-moral-political/u,
  };
  for (const record of batch) {
    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(/\s+/u).filter(Boolean).length, 0), 0);
    assert.ok(words >= 5000, `${record.slug} has ${words} substantive words`);
    assert.ok(record.sources.some((source) => source.href.includes('gutenberg.org')), `${record.slug} has a primary text source`);
    assert.ok(record.sources.some((source) => scholarlyDomains[record.slug].test(source.href)), `${record.slug} has a relevant scholarly source`);
    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), `${record.slug} prose is cited paragraph by paragraph`);
  }
});

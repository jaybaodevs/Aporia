import { readFile, writeFile } from 'node:fs/promises';

const path = 'tests/unit/work-editorial.test.mjs';
const source = await readFile(path, 'utf8');
const start = source.indexOf("test('batch eight contains substantive cited expansions for Mill and Du Bois'");
if (start < 0) throw new Error('Batch eight test not found.');
const replacement = [
  "test('batch eight contains substantive cited expansions for Mill and Du Bois', async () => {",
  "  const records = JSON.parse(await readFile('resources/content/work-expansion.json', 'utf8'));",
  "  const batch = records.filter((record) => ['utilitarianism-mill', 'on-liberty', 'souls-of-black-folk'].includes(record.slug));",
  "  assert.deepEqual(batch.map((record) => record.slug), ['utilitarianism-mill', 'on-liberty', 'souls-of-black-folk']);",
  '',
  '  for (const record of batch) {',
  "    const words = record.sections.reduce((total, section) => total + section.paragraphs.reduce((sectionTotal, paragraph) => sectionTotal + paragraph.text.trim().split(' ').filter(Boolean).length, 0), 0);",
  "    assert.ok(words >= 5000, record.slug + ' has ' + words + ' substantive words');",
  "    assert.ok(record.sources.some((source) => source.href.includes('gutenberg.org')), record.slug + ' has a primary text source');",
  "    assert.ok(record.sources.some((source) => source.href.includes('plato.stanford.edu') || source.href.includes('iep.utm.edu')), record.slug + ' has a scholarly source');",
  "    assert.ok(record.sections.every((section) => section.paragraphs.every((paragraph) => paragraph.citations.length > 0)), record.slug + ' prose is cited paragraph by paragraph');",
  '  }',
  '});',
].join('\n');
await writeFile(path, source.slice(0, start) + replacement + '\n');

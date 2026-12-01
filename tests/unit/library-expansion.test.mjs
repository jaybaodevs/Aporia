import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  calculateWorkReadingMinutes,
  auditWorkEntries,
  countWorkArticleWords,
  workArticleStatus,
} from '../../scripts/library-expansion-core.mjs';
import { measureWorkArticleWords } from '../../resources/js/content/work-word-count.ts';

test('counts authored article paragraphs and subsections but excludes sources and marked quotations', () => {
  const entry = {
    kind: 'work',
    slug: 'sample-work',
    summary: 'This metadata must not count.',
    sections: [{
      heading: 'A section heading is not prose count.',
      paragraphs: ['Thought and reason.', 'A second paragraph.', 'Direct quotation is excluded.'],
      quotedParagraphs: [2],
      subsections: [{ heading: 'Nested heading is excluded.', paragraphs: ['Nested words here.'] }],
    }],
    sources: [{ label: 'Source labels do not count.', bibliography: 'Nor does bibliography.', href: 'https://example.org/' }],
  };

  assert.equal(countWorkArticleWords(entry), 9);
});

test('subtracts only explicitly marked direct quotation spans, preserving titles and scare quotes', () => {
  const entry = {
    kind: 'work',
    slug: 'critique-of-pure-reason',
    sections: [{ heading: 'Example', paragraphs: [
      'Kant cites “All bodies are extended” as an example. The term “analytic” and The Republic remain prose.',
    ] }],
    sources: [],
  };
  const exclusions = [{ sectionIndex: 0, paragraphIndex: 0, phrase: 'All bodies are extended' }];
  assert.equal(countWorkArticleWords(entry, exclusions), 13);
  assert.deepEqual(measureWorkArticleWords(entry.sections, exclusions), {
    rawWordCount: 17,
    excludedQuotationWordCount: 4,
    substantiveWordCount: 13,
    readingMinutes: 1,
  });
});

test('rejects a quote exclusion that is missing or repeated in its paragraph', () => {
  const sections = [{ paragraphs: ['The phrase “forced to be free” appears twice: “forced to be free”.'] }];
  assert.throws(() => measureWorkArticleWords(sections, [{ sectionIndex: 0, paragraphIndex: 0, phrase: 'forced to be free' }]), /exactly once/);
  assert.throws(() => measureWorkArticleWords(sections, [{ sectionIndex: 1, paragraphIndex: 0, phrase: 'forced to be free' }]), /Invalid direct-quotation exclusion/);
});

test('marks a work incomplete at 4,999 words and complete at 5,000', () => {
  const makeWork = (count) => ({
    kind: 'work',
    slug: 'sample-work',
    sections: [{ heading: 'Article', paragraphs: [Array(count).fill('analysis').join(' ')] }],
    sources: [],
  });

  assert.equal(workArticleStatus(makeWork(4999)), 'incomplete');
  assert.equal(workArticleStatus(makeWork(5000)), 'complete');
});

test('Critique of Pure Reason clears the substantive minimum with cited analysis', async () => {
  const records = JSON.parse(await readFile(new URL('../../resources/content/work-expansion.json', import.meta.url), 'utf8'));
  const authored = records.find(({ slug }) => slug === 'critique-of-pure-reason');
  const entry = {
    kind: 'work',
    slug: authored.slug,
    sections: authored.sections.map((section) => ({
      ...section,
      paragraphs: section.paragraphs.map(({ text }) => text),
      subsections: section.subsections?.map((subsection) => ({ ...subsection, paragraphs: subsection.paragraphs.map(({ text }) => text) })),
    })),
  };
  const audit = auditWorkEntries([entry])[0];
  assert.ok(audit.wordCount >= 5080, `Expected a modest margin; got ${audit.wordCount} substantive words.`);
  assert.ok(authored.sections[18].paragraphs.some(({ text, citations }) => text.includes('rainbow’s sensory appearance')
    && citations.some(({ sourceId, locator }) => sourceId === 'sep-kant-transcendental-idealism' && locator === 'The Empirical Thing in Itself')));
});

test('calculates editorial reading time at 250 words per minute', () => {
  assert.equal(calculateWorkReadingMinutes(4999), 20);
  assert.equal(calculateWorkReadingMinutes(5000), 20);
  assert.equal(calculateWorkReadingMinutes(5001), 21);
  assert.equal(calculateWorkReadingMinutes(0), 1);
});

test('audits only work entries and rejects duplicate work slugs', () => {
  const entries = [
    { kind: 'idea', slug: 'stoicism', sections: [] },
    { kind: 'work', slug: 'apology', title: 'Apology', author: 'Plato', sections: [{ paragraphs: ['Sourced prose.'] }] },
  ];
  assert.deepEqual(auditWorkEntries(entries), [{
    slug: 'apology',
    title: 'Apology',
    author: 'Plato',
    wordCount: 2,
    rawWordCount: 2,
    excludedQuotationWordCount: 0,
    readingMinutes: 1,
    status: 'incomplete',
  }]);
  assert.throws(() => auditWorkEntries([...entries, entries[1]]), /duplicate work slug/);
});

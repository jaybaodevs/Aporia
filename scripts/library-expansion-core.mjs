import quoteExclusionsBySlug from '../resources/content/work-quote-exclusions.json' with { type: 'json' };
import { measureWorkArticleWords } from '../resources/js/content/work-word-count.ts';

export const MINIMUM_WORK_ARTICLE_WORDS = 5000;
export const WORK_ARTICLE_WORDS_PER_MINUTE = 250;

export function countWorkArticleWords(entry, exclusions = quoteExclusionsBySlug[entry?.slug] ?? []) {
  if (!entry || entry.kind !== 'work' || !Array.isArray(entry.sections)) {
    throw new TypeError('Work article word count requires a work entry with sections.');
  }
  return measureWorkArticleWords(entry.sections, exclusions).substantiveWordCount;
}

export function workArticleStatus(entry) {
  return countWorkArticleWords(entry) >= MINIMUM_WORK_ARTICLE_WORDS ? 'complete' : 'incomplete';
}

export function calculateWorkReadingMinutes(wordTotal) {
  if (!Number.isFinite(wordTotal) || wordTotal < 0) {
    throw new RangeError('Work article word count must be a finite, non-negative number.');
  }
  return Math.max(1, Math.ceil(wordTotal / WORK_ARTICLE_WORDS_PER_MINUTE));
}

export function auditWorkEntries(entries) {
  if (!Array.isArray(entries)) throw new TypeError('Library expansion audit requires an entry array.');
  const works = entries.filter((entry) => entry?.kind === 'work');
  const slugs = new Set();
  return works.map((entry) => {
    if (typeof entry.slug !== 'string' || !entry.slug.trim() || slugs.has(entry.slug)) {
      throw new Error('Library expansion audit found a missing or duplicate work slug.');
    }
    slugs.add(entry.slug);
    const metrics = measureWorkArticleWords(entry.sections, quoteExclusionsBySlug[entry.slug] ?? []);
    return {
      slug: entry.slug,
      title: entry.title,
      author: entry.author,
      wordCount: metrics.substantiveWordCount,
      rawWordCount: metrics.rawWordCount,
      excludedQuotationWordCount: metrics.excludedQuotationWordCount,
      readingMinutes: metrics.readingMinutes,
      status: metrics.substantiveWordCount >= MINIMUM_WORK_ARTICLE_WORDS ? 'complete' : 'incomplete',
    };
  });
}

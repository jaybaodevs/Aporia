import authoredRecords from '../../content/work-expansion.json';
import quoteExclusions from '../../content/work-quote-exclusions.json';
import { measureWorkArticleWords, type WorkArticleWordMetrics, type WorkQuoteExclusion } from './work-word-count';
import type {
  CitationRef,
  EntrySection,
  EntrySource,
  WorkEntry,
  WorkReaderCompanion,
  WorkRelationship,
  WorkStructurePart,
} from './library';

type CitedParagraph = { text: string; citations: CitationRef[] };
type EditorialSection = {
  heading: string;
  paragraphs: CitedParagraph[];
  subsections?: Array<{ heading: string; paragraphs: CitedParagraph[] }>;
};
export type WorkEditorialRecord = {
  slug: string;
  editorialClassification: string;
  sources: EntrySource[];
  sections: EditorialSection[];
  structure: WorkStructurePart[];
  readerCompanion: WorkReaderCompanion;
  relatedEntries: WorkRelationship[];
  editionNote: string;
};

const records = authoredRecords as WorkEditorialRecord[];
const recordsBySlug = new Map(records.map((record) => [record.slug, record]));

function toSection(section: EditorialSection): EntrySection {
  return {
    heading: section.heading,
    paragraphs: section.paragraphs.map(({ text }) => text),
    paragraphCitations: section.paragraphs.map(({ citations }) => citations),
    subsections: section.subsections?.map((subsection) => ({
      heading: subsection.heading,
      paragraphs: subsection.paragraphs.map(({ text }) => text),
      paragraphCitations: subsection.paragraphs.map(({ citations }) => citations),
    })),
  };
}

export function applyWorkEditorial(entry: WorkEntry): WorkEntry {
  const record = recordsBySlug.get(entry.slug);
  if (!record) return entry;
  return {
    ...entry,
    editorialClassification: record.editorialClassification,
    sections: record.sections.map(toSection),
    sources: record.sources,
    structure: record.structure,
    readerCompanion: record.readerCompanion,
    relatedEntries: record.relatedEntries,
    editionNote: record.editionNote,
  };
}

export function workArticleWordCount(entry: Pick<WorkEntry, 'slug' | 'sections'>): number {
  return workArticleWordMetrics(entry).substantiveWordCount;
}

export function workArticleReadingMinutes(entry: Pick<WorkEntry, 'slug' | 'sections'>): number {
  return workArticleWordMetrics(entry).readingMinutes;
}

export function workArticleWordMetrics(entry: Pick<WorkEntry, 'slug' | 'sections'>): WorkArticleWordMetrics {
  const work = entry as Pick<WorkEntry, 'slug' | 'sections'>;
  const exclusions = (quoteExclusions as Record<string, WorkQuoteExclusion[]>)[work.slug] ?? [];
  return measureWorkArticleWords(work.sections, exclusions);
}

export const workEditorialSlugs = records.map((record) => record.slug);

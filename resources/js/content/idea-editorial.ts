import authoredRecords from '../../content/idea-expansion.json';
import type {
  CitationRef,
  EntrySection,
  IdeaEntry,
  IdeaRelationship,
} from './library';

type ParagraphSource = {
  text: string;
  citations: CitationRef[];
};

type IdeaEditorialRecord = {
  slug: string;
  category: string;
  alternativeTerms?: string[];
  subtitle?: string;
  centralQuestion: string;
  inquiryAreas: string[];
  sources: IdeaEntry['sources'];
  sections: Array<{ heading: string; paragraphs: ParagraphSource[] }>;
  distinctions?: IdeaEntry['distinctions'];
  debates?: IdeaEntry['debates'];
  editorialNotes?: IdeaEntry['editorialNotes'];
  relationships?: IdeaRelationship[];
  recommendedReading?: IdeaEntry['recommendedReading'];
};

const records = authoredRecords as IdeaEditorialRecord[];
const recordBySlug = new Map(records.map((record) => [record.slug, record]));

export function applyIdeaEditorial(entry: IdeaEntry): IdeaEntry {
  const record = recordBySlug.get(entry.slug);
  if (!record) return entry;

  const sections: EntrySection[] = record.sections.map((section) => ({
    heading: section.heading,
    paragraphs: section.paragraphs.map((paragraph) => paragraph.text),
    paragraphCitations: section.paragraphs.map((paragraph) => paragraph.citations),
  }));

  return {
    ...entry,
    category: record.category,
    alternativeTerms: record.alternativeTerms,
    subtitle: record.subtitle,
    centralQuestion: record.centralQuestion,
    inquiryAreas: record.inquiryAreas,
    sections,
    sources: record.sources,
    distinctions: record.distinctions,
    debates: record.debates,
    editorialNotes: record.editorialNotes,
    relationships: record.relationships,
    recommendedReading: record.recommendedReading,
  };
}

export const ideaEditorialSlugs = records.map((record) => record.slug);

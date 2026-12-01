export const WORK_ARTICLE_WORDS_PER_MINUTE = 250;

export type WorkQuoteExclusion = {
  sectionIndex: number;
  subsectionIndex?: number;
  paragraphIndex: number;
  phrase: string;
  sourceId?: string;
  locator?: string;
};

export type WorkArticleWordMetrics = {
  rawWordCount: number;
  excludedQuotationWordCount: number;
  substantiveWordCount: number;
  readingMinutes: number;
};

type CountedSection = {
  paragraphs?: string[];
  quotedParagraphs?: number[];
  subsections?: Array<{ paragraphs?: string[]; quotedParagraphs?: number[] }>;
};

function countWords(text: string): number {
  return String(text).trim().split(/\s+/u).filter(Boolean).length;
}

function sectionParagraphs(sections: CountedSection[]) {
  const paragraphs: Array<{
    sectionIndex: number;
    subsectionIndex?: number;
    paragraphIndex: number;
    text: string;
    wholeParagraph: boolean;
  }> = [];
  sections.forEach((section, sectionIndex) => {
    (section.paragraphs ?? []).forEach((text, paragraphIndex) => {
      paragraphs.push({ sectionIndex, paragraphIndex, text, wholeParagraph: new Set(section.quotedParagraphs ?? []).has(paragraphIndex) });
    });
    (section.subsections ?? []).forEach((subsection, subsectionIndex) => {
      (subsection.paragraphs ?? []).forEach((text, paragraphIndex) => {
        paragraphs.push({ sectionIndex, subsectionIndex, paragraphIndex, text, wholeParagraph: new Set(subsection.quotedParagraphs ?? []).has(paragraphIndex) });
      });
    });
  });
  return paragraphs;
}

function sameLocation(paragraph: ReturnType<typeof sectionParagraphs>[number], exclusion: WorkQuoteExclusion): boolean {
  return paragraph.sectionIndex === exclusion.sectionIndex
    && paragraph.paragraphIndex === exclusion.paragraphIndex
    && paragraph.subsectionIndex === exclusion.subsectionIndex;
}

export function measureWorkArticleWords(sections: CountedSection[], exclusions: WorkQuoteExclusion[] = []): WorkArticleWordMetrics {
  if (!Array.isArray(sections)) throw new TypeError('Work article word count requires sections.');
  const paragraphs = sectionParagraphs(sections);
  let rawWordCount = 0;
  let excludedQuotationWordCount = 0;

  for (const paragraph of paragraphs) {
    const rawWords = countWords(paragraph.text);
    rawWordCount += rawWords;
    if (paragraph.wholeParagraph) excludedQuotationWordCount += rawWords;
  }

  const seenLocations = new Set<string>();
  for (const exclusion of exclusions) {
    const location = [exclusion.sectionIndex, exclusion.subsectionIndex ?? '-', exclusion.paragraphIndex].join(':');
    if (seenLocations.has(location)) throw new Error(`Duplicate direct-quotation exclusion at ${location}.`);
    seenLocations.add(location);
    const paragraph = paragraphs.find((candidate) => sameLocation(candidate, exclusion));
    if (!paragraph || paragraph.wholeParagraph || !exclusion.phrase?.trim()) {
      throw new Error(`Invalid direct-quotation exclusion at ${location}.`);
    }
    const first = paragraph.text.indexOf(exclusion.phrase);
    if (first < 0 || first !== paragraph.text.lastIndexOf(exclusion.phrase)) {
      throw new Error(`Direct-quotation phrase must occur exactly once at ${location}.`);
    }
    excludedQuotationWordCount += countWords(exclusion.phrase);
  }

  const substantiveWordCount = rawWordCount - excludedQuotationWordCount;
  return {
    rawWordCount,
    excludedQuotationWordCount,
    substantiveWordCount,
    readingMinutes: Math.max(1, Math.ceil(substantiveWordCount / WORK_ARTICLE_WORDS_PER_MINUTE)),
  };
}

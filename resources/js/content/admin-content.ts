import type { EntryArtwork } from './artwork';
import type { EntrySection, EntrySource, PhilosopherReadingRecommendation, PhilosopherRelationship, PhilosopherTimelineEvent, WorkEntry } from './library';

export type ContentKind = 'philosopher' | 'idea' | 'work' | 'featured_quote';
export type ContentVersionStatus = 'draft' | 'published' | 'archived';

type ContentBase = {
  title: string;
  summary: string;
  artwork: ContentArtwork;
  sections: EntrySection[];
  sources: EntrySource[];
};

export type ContentArtwork = EntryArtwork & {
  storageBucket?: 'content-drafts';
  storagePath?: string;
};

export type PhilosopherContentPayload = ContentBase & {
  lifespan: string;
  editorialDepth?: 'introductory' | 'standard' | 'comprehensive';
  timeline?: PhilosopherTimelineEvent[];
  readingGuide?: PhilosopherReadingRecommendation[];
  relationships?: PhilosopherRelationship[];
};

export type IdeaContentPayload = ContentBase & {
  category?: string;
  alternativeTerms?: string[];
  subtitle?: string;
  centralQuestion?: string;
  inquiryAreas?: string[];
  distinctions?: Array<{ label: string; title: string; explanation: string; citations: Array<{ sourceId: string; locator?: string }> }>;
  debates?: Array<{ title: string; position: string; objection: string; response: string; openQuestion: string; citations: Array<{ sourceId: string; locator?: string }> }>;
  editorialNotes?: Array<{ label: string; text: string; citations: Array<{ sourceId: string; locator?: string }> }>;
  relationships?: Array<{ targetKind: 'philosopher' | 'idea' | 'work'; targetSlug: string; targetTitle: string; type: string; note: string; citations: Array<{ sourceId: string; locator?: string }> }>;
  recommendedReading?: Array<{ workSlug: string; note: string; citations: Array<{ sourceId: string; locator?: string }> }>;
};

export type WorkContentPayload = ContentBase & Pick<WorkEntry,
  'author' | 'attribution' | 'originalTitle' | 'compositionDate' | 'translator' |
  'readingHref' | 'readingLabel' | 'rightsNote' | 'editorialClassification' |
  'structure' | 'readerCompanion' | 'relatedEntries' | 'editionNote'
>;

export type FeaturedQuoteContentPayload = {
  text: string;
  speaker: string;
  work: string;
  passage: string;
  translator: string;
  context: string;
  sourceHref: string;
  philosopherHref: string;
  artwork: ContentArtwork;
};

export type ContentPayload =
  | PhilosopherContentPayload
  | IdeaContentPayload
  | WorkContentPayload
  | FeaturedQuoteContentPayload;

export type ContentItemRecord = {
  id: string;
  kind: ContentKind;
  slug: string;
  created_at: string;
  updated_at: string;
};

export type ContentVersionRecord = {
  id: string;
  content_item_id: string;
  version_number: number;
  status: ContentVersionStatus;
  payload: ContentPayload;
  edited_by: string | null;
  created_at: string;
};

export type ContentValidationIssue = {
  field: string;
  code: string;
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeArtworkSource(value: unknown): value is string {
  if (isHttpsUrl(value)) return true;
  return typeof value === 'string' && value.startsWith('/images/') &&
    !value.startsWith('//') && !value.includes('\\') &&
    !value.split('/').includes('..') && !/[?#]/.test(value);
}

export function validateArtworkUpload(file: { type: string; size: number }): string | null {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'artwork.file_type_invalid';
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > 10 * 1024 * 1024) return 'artwork.file_size_invalid';
  return null;
}

function validateArtwork(
  value: unknown,
  issues: ContentValidationIssue[],
  allowPrivateMedia: boolean,
) {
  if (!isRecord(value) || !hasText(value.kind) || !hasText(value.alt)) {
    issues.push({ field: 'artwork', code: 'artwork.required' });
    return;
  }

  const hasPrivateMedia = hasText(value.storagePath);
  if (hasPrivateMedia && !allowPrivateMedia) {
    issues.push({ field: 'artwork.storagePath', code: 'artwork.private_media_unpublished' });
  }
  if (hasPrivateMedia && allowPrivateMedia) {
    if (value.storageBucket !== 'content-drafts' ||
      !/^drafts\/[0-9a-f-]{36}\/[a-z0-9-]+\/[a-z0-9-]+\.(?:jpg|png|webp)$/i.test(value.storagePath as string)) {
      issues.push({ field: 'artwork.storagePath', code: 'artwork.private_path_invalid' });
    }
    for (const field of ['creator', 'sourceTitle', 'license']) {
      if (!hasText(value[field])) issues.push({ field: 'artwork.' + field, code: 'artwork.media_credit_required' });
    }
    if (!isHttpsUrl(value.licenseHref)) {
      issues.push({ field: 'artwork.licenseHref', code: 'artwork.media_license_https' });
    }
    if (hasText(value.src) && !isSafeArtworkSource(value.src)) {
      issues.push({ field: 'artwork.src', code: 'artwork.src_invalid' });
    }
  } else if (!isSafeArtworkSource(value.src)) {
    issues.push({ field: 'artwork.src', code: 'artwork.src_invalid' });
  }

  if (value.kind === 'portrait') {
    for (const field of ['creator', 'sourceTitle', 'license']) {
      if (!hasText(value[field])) issues.push({ field: 'artwork.' + field, code: 'artwork.credit_required' });
    }
    if (!isHttpsUrl(value.licenseHref)) {
      issues.push({ field: 'artwork.licenseHref', code: 'artwork.license_https' });
    }
  } else if (value.kind === 'concept' || value.kind === 'cover') {
    if (!hasText(value.credit)) issues.push({ field: 'artwork.credit', code: 'artwork.credit_required' });
  } else {
    issues.push({ field: 'artwork.kind', code: 'artwork.kind_invalid' });
  }
}

function requireText(
  payload: Record<string, unknown>,
  field: string,
  issues: ContentValidationIssue[],
  code = field + '.required',
) {
  if (!hasText(payload[field])) issues.push({ field, code });
}

function validateCitationRefs(value: unknown, sourceIds: Set<string>, field: string, issues: ContentValidationIssue[]) {
  if (!Array.isArray(value) || value.some((citation) =>
    !isRecord(citation) || !hasText(citation.sourceId) ||
    (citation.locator !== undefined && !hasText(citation.locator))
  )) {
    issues.push({ field, code: 'citations.invalid' });
    return;
  }
  if (value.some((citation) => !sourceIds.has((citation as { sourceId: string }).sourceId))) {
    issues.push({ field, code: 'citations.source_missing' });
  }
}

function validateProfileSections(sections: unknown[], sourceIds: Set<string>, field: string, issues: ContentValidationIssue[]) {
  for (const [index, section] of sections.entries()) {
    if (!isRecord(section)) continue;
    const sectionPath = `${field}.${index}`;
    if (section.paragraphCitations !== undefined) {
      if (!Array.isArray(section.paragraphCitations) || section.paragraphCitations.length !== (Array.isArray(section.paragraphs) ? section.paragraphs.length : 0)) {
        issues.push({ field: sectionPath + '.paragraphCitations', code: 'citations.paragraph_count' });
      } else {
        section.paragraphCitations.forEach((refs, paragraphIndex) =>
          validateCitationRefs(refs, sourceIds, `${sectionPath}.paragraphCitations.${paragraphIndex}`, issues),
        );
      }
    }
    if (section.subsections !== undefined) {
      if (!Array.isArray(section.subsections) || section.subsections.some((subsection) =>
        !isRecord(subsection) || !hasText(subsection.heading) || !Array.isArray(subsection.paragraphs) ||
        subsection.paragraphs.length === 0 || subsection.paragraphs.some((paragraph) => !hasText(paragraph))
      )) {
        issues.push({ field: sectionPath + '.subsections', code: 'sections.invalid' });
      } else {
        validateProfileSections(section.subsections, sourceIds, sectionPath + '.subsections', issues);
      }
    }
  }
}

function validateOptionalPhilosopherData(value: Record<string, unknown>, sources: unknown[], issues: ContentValidationIssue[]) {
  if (value.editorialDepth !== undefined && !['introductory', 'standard', 'comprehensive'].includes(String(value.editorialDepth))) {
    issues.push({ field: 'editorialDepth', code: 'editorialDepth.invalid' });
  }

  const sourceIds = new Set<string>();
  const sourceRecords = sources.filter(isRecord);
  for (const source of sourceRecords) {
    if (source.bibliography !== undefined && !hasText(source.bibliography)) {
      issues.push({ field: 'sources.bibliography', code: 'sources.bibliography_invalid' });
    }
    if (source.id === undefined) continue;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(source.id)) || sourceIds.has(String(source.id))) {
      issues.push({ field: 'sources.id', code: 'sources.id_invalid' });
    } else {
      sourceIds.add(String(source.id));
    }
  }
  if (Array.isArray(value.sections)) validateProfileSections(value.sections, sourceIds, 'sections', issues);

  if (value.timeline !== undefined) {
    if (!Array.isArray(value.timeline) || value.timeline.some((event) =>
      !isRecord(event) || !hasText(event.date) ||
      !['exact', 'approximate', 'range'].includes(String(event.datePrecision)) || !hasText(event.description) ||
      !Array.isArray(event.citations) || event.citations.length === 0
    )) {
      issues.push({ field: 'timeline', code: 'timeline.invalid' });
    } else {
      value.timeline.forEach((event, index) => validateCitationRefs((event as Record<string, unknown>).citations, sourceIds, `timeline.${index}.citations`, issues));
    }
  }

  if (value.readingGuide !== undefined && (!Array.isArray(value.readingGuide) || value.readingGuide.some((item) =>
    !isRecord(item) || !['new-to-philosophy', 'new-to-philosopher', 'new-to-nietzsche', 'deeper-study'].includes(String(item.audience)) ||
    !hasText(item.title) || !hasText(item.reason) ||
    (item.workSlug !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(item.workSlug))) ||
    (item.proposed === true && item.workSlug !== undefined) ||
    (item.workSlug === undefined && item.proposed !== true)
  ))) {
    issues.push({ field: 'readingGuide', code: 'readingGuide.invalid' });
  }

  const relationTypes = ['authored', 'discusses', 'developed', 'criticized', 'influenced', 'influenced-by', 'associated-with', 'scholarly-debate'];
  if (value.relationships !== undefined && (!Array.isArray(value.relationships) || value.relationships.some((relation) =>
    !isRecord(relation) || !['philosopher', 'idea', 'work'].includes(String(relation.targetKind)) ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(relation.targetSlug ?? '')) || !hasText(relation.targetTitle) ||
    !relationTypes.includes(String(relation.type)) || !hasText(relation.note) || !Array.isArray(relation.citations) || relation.citations.length === 0
  ))) {
    issues.push({ field: 'relationships', code: 'relationships.invalid' });
  } else if (Array.isArray(value.relationships)) {
    value.relationships.forEach((relation, index) => {
      if (isRecord(relation)) validateCitationRefs(relation.citations, sourceIds, `relationships.${index}.citations`, issues);
    });
  }
}

function validateOptionalIdeaData(value: Record<string, unknown>, sources: unknown[], issues: ContentValidationIssue[]) {
  const optionalText = ['category', 'subtitle', 'centralQuestion'];
  optionalText.forEach((field) => {
    if (value[field] !== undefined && !hasText(value[field])) {
      issues.push({ field, code: field + '.required' });
    }
  });
  for (const field of ['alternativeTerms', 'inquiryAreas']) {
    if (value[field] !== undefined && (!Array.isArray(value[field]) || value[field].some((item) => !hasText(item)))) {
      issues.push({ field, code: field + '.invalid' });
    }
  }

  const sourceIds = new Set<string>();
  for (const source of sources.filter(isRecord)) {
    if (source.id === undefined) continue;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(source.id)) || sourceIds.has(String(source.id))) {
      issues.push({ field: 'sources.id', code: 'sources.id_invalid' });
    } else {
      sourceIds.add(String(source.id));
    }
    if (source.bibliography !== undefined && !hasText(source.bibliography)) {
      issues.push({ field: 'sources.bibliography', code: 'sources.bibliography_invalid' });
    }
  }
  if (Array.isArray(value.sections)) validateProfileSections(value.sections, sourceIds, 'sections', issues);

  const validateCitedCollection = (
    field: string,
    isValid: (item: Record<string, unknown>) => boolean,
  ) => {
    if (value[field] === undefined) return;
    if (!Array.isArray(value[field]) || value[field].some((item) => !isRecord(item) || !isValid(item))) {
      issues.push({ field, code: field + '.invalid' });
      return;
    }
    (value[field] as unknown[]).forEach((item, index) => {
      if (isRecord(item)) validateCitationRefs(item.citations, sourceIds, field + '.' + index + '.citations', issues);
    });
  };

  validateCitedCollection('distinctions', (item) =>
    hasText(item.label) && hasText(item.title) && hasText(item.explanation) &&
    Array.isArray(item.citations) && item.citations.length > 0,
  );
  validateCitedCollection('debates', (item) =>
    hasText(item.title) && hasText(item.position) && hasText(item.objection) &&
    hasText(item.response) && hasText(item.openQuestion) &&
    Array.isArray(item.citations) && item.citations.length > 0,
  );
  validateCitedCollection('editorialNotes', (item) =>
    hasText(item.label) && hasText(item.text) && Array.isArray(item.citations) && item.citations.length > 0,
  );

  const ideaRelationTypes = [
    'authored', 'discusses', 'developed', 'criticized', 'influenced', 'influenced-by',
    'associated-with', 'scholarly-debate', 'related-to', 'contrasts-with',
    'conceptually-overlaps', 'historically-connected',
  ];
  validateCitedCollection('relationships', (item) =>
    ['philosopher', 'idea', 'work'].includes(String(item.targetKind)) &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(item.targetSlug ?? '')) && hasText(item.targetTitle) &&
    ideaRelationTypes.includes(String(item.type)) && hasText(item.note) &&
    Array.isArray(item.citations) && item.citations.length > 0,
  );
  validateCitedCollection('recommendedReading', (item) =>
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(item.workSlug ?? '')) && hasText(item.note) &&
    Array.isArray(item.citations) && item.citations.length > 0,
  );
}

function validateOptionalWorkData(value: Record<string, unknown>, sources: unknown[], issues: ContentValidationIssue[]) {
  for (const field of ['editorialClassification', 'editionNote']) {
    if (value[field] !== undefined && !hasText(value[field])) issues.push({ field, code: field + '.required' });
  }
  const sourceIds = new Set<string>();
  for (const source of sources.filter(isRecord)) {
    if (source.id === undefined) continue;
    if (!slugPattern.test(String(source.id)) || sourceIds.has(String(source.id))) {
      issues.push({ field: 'sources.id', code: 'sources.id_invalid' });
    } else sourceIds.add(String(source.id));
    if (source.bibliography !== undefined && !hasText(source.bibliography)) {
      issues.push({ field: 'sources.bibliography', code: 'sources.bibliography_invalid' });
    }
  }
  if (Array.isArray(value.sections)) validateProfileSections(value.sections, sourceIds, 'sections', issues);

  if (value.structure !== undefined && (!Array.isArray(value.structure) || value.structure.some((part) =>
    !isRecord(part) || !hasText(part.label) || !hasText(part.description) || !Array.isArray(part.citations) || part.citations.length === 0
  ))) {
    issues.push({ field: 'structure', code: 'structure.invalid' });
  } else if (Array.isArray(value.structure)) {
    value.structure.forEach((part, index) => {
      if (isRecord(part)) validateCitationRefs(part.citations, sourceIds, `structure.${index}.citations`, issues);
    });
  }

  if (value.readerCompanion !== undefined) {
    const companion = value.readerCompanion;
    if (!isRecord(companion) || !hasText(companion.approach) || !Array.isArray(companion.guideposts) || companion.guideposts.length === 0 ||
        !Array.isArray(companion.questions) || companion.questions.length === 0) {
      issues.push({ field: 'readerCompanion', code: 'readerCompanion.invalid' });
    } else {
      for (const [index, guide] of companion.guideposts.entries()) {
        if (!isRecord(guide) || !hasText(guide.label) || !hasText(guide.explanation) || !Array.isArray(guide.citations) || guide.citations.length === 0) {
          issues.push({ field: `readerCompanion.guideposts.${index}`, code: 'guidepost.invalid' });
        } else validateCitationRefs(guide.citations, sourceIds, `readerCompanion.guideposts.${index}.citations`, issues);
      }
      for (const [index, question] of companion.questions.entries()) {
        if (!isRecord(question) || !hasText(question.question) || !hasText(question.whyItMatters) || !Array.isArray(question.citations) || question.citations.length === 0) {
          issues.push({ field: `readerCompanion.questions.${index}`, code: 'question.invalid' });
        } else validateCitationRefs(question.citations, sourceIds, `readerCompanion.questions.${index}.citations`, issues);
      }
    }
  }

  if (value.relatedEntries !== undefined && (!Array.isArray(value.relatedEntries) || value.relatedEntries.some((relation) =>
    !isRecord(relation) || !['philosopher', 'idea', 'work'].includes(String(relation.targetKind)) ||
    !slugPattern.test(String(relation.targetSlug ?? '')) || !hasText(relation.targetTitle) ||
    !hasText(relation.relation) || !hasText(relation.note) || !Array.isArray(relation.citations) || relation.citations.length === 0
  ))) {
    issues.push({ field: 'relatedEntries', code: 'relatedEntries.invalid' });
  } else if (Array.isArray(value.relatedEntries)) {
    value.relatedEntries.forEach((relation, index) => {
      if (isRecord(relation)) validateCitationRefs(relation.citations, sourceIds, `relatedEntries.${index}.citations`, issues);
    });
  }
}

export function validateContentPayload(
  kind: ContentKind,
  slug: string,
  value: unknown,
  options: { allowPrivateMedia?: boolean } = {},
): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = [];
  if (!slugPattern.test(slug)) issues.push({ field: 'slug', code: 'slug.invalid' });
  if (!isRecord(value)) return [...issues, { field: 'payload', code: 'payload.object_required' }];

  if (kind === 'featured_quote') {
    for (const field of ['text', 'speaker', 'work', 'passage', 'translator', 'context']) {
      requireText(value, field, issues);
    }
    if (!isHttpsUrl(value.sourceHref)) {
      issues.push({ field: 'sourceHref', code: 'sourceHref.https' });
    }
    if (typeof value.philosopherHref !== 'string' || !/^\/philosophers\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(value.philosopherHref)) {
      issues.push({ field: 'philosopherHref', code: 'philosopherHref.invalid' });
    }
    validateArtwork(value.artwork, issues, options.allowPrivateMedia === true);
    return issues;
  }

  for (const field of ['title', 'summary']) requireText(value, field, issues);
  validateArtwork(value.artwork, issues, options.allowPrivateMedia === true);

  if (!Array.isArray(value.sections) || value.sections.length === 0 || value.sections.some((section) =>
    !isRecord(section) || !hasText(section.heading) || !Array.isArray(section.paragraphs) ||
    section.paragraphs.length === 0 || section.paragraphs.some((paragraph) => !hasText(paragraph))
  )) {
    issues.push({ field: 'sections', code: 'sections.invalid' });
  }

  if (!Array.isArray(value.sources) || value.sources.length === 0 || value.sources.some((source) =>
    !isRecord(source) || !hasText(source.label) || !isHttpsUrl(source.href)
  )) {
    issues.push({ field: 'sources', code: 'sources.required' });
    if (Array.isArray(value.sources) && value.sources.some((source) => isRecord(source) && !isHttpsUrl(source.href))) {
      issues.push({ field: 'sources.href', code: 'sources.href_https' });
    }
  }

  if (kind === 'philosopher') requireText(value, 'lifespan', issues);
  if (kind === 'philosopher' && Array.isArray(value.sources)) validateOptionalPhilosopherData(value, value.sources, issues);
  if (kind === 'idea' && Array.isArray(value.sources)) validateOptionalIdeaData(value, value.sources, issues);
  if (kind === 'work') {
    for (const field of ['author', 'originalTitle', 'compositionDate', 'translator', 'readingLabel', 'rightsNote']) {
      requireText(value, field, issues);
    }
    if (!isHttpsUrl(value.readingHref)) issues.push({ field: 'readingHref', code: 'readingHref.https' });
    if (Array.isArray(value.sources)) validateOptionalWorkData(value, value.sources, issues);
  }

  return issues;
}

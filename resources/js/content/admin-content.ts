import type { EntryArtwork } from './artwork';
import type { EntrySection, EntrySource } from './library';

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
};

export type IdeaContentPayload = ContentBase;

export type WorkContentPayload = ContentBase & {
  author: string;
  attribution?: string;
  originalTitle: string;
  compositionDate: string;
  translator: string;
  readingHref: string;
  readingLabel: string;
  rightsNote: string;
};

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
  if (kind === 'work') {
    for (const field of ['author', 'originalTitle', 'compositionDate', 'translator', 'readingLabel', 'rightsNote']) {
      requireText(value, field, issues);
    }
    if (!isHttpsUrl(value.readingHref)) issues.push({ field: 'readingHref', code: 'readingHref.https' });
  }

  return issues;
}

const validKinds = new Set(['philosopher', 'idea', 'work', 'featured_quote']);

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function safeArtworkSource(value) {
  if (isHttpsUrl(value)) return true;
  return typeof value === 'string' && value.startsWith('/images/') && !value.startsWith('//') &&
    !value.includes('\\') && !value.split('/').includes('..') && !/[?#]/.test(value);
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateIdeaPayload(payload, issues) {
  for (const field of ['category', 'subtitle', 'centralQuestion']) {
    if (payload[field] !== undefined && !hasText(payload[field])) issues.push(field);
  }
  for (const field of ['alternativeTerms', 'inquiryAreas']) {
    if (payload[field] !== undefined && (!Array.isArray(payload[field]) || payload[field].some((item) => !hasText(item)))) {
      issues.push(field);
    }
  }

  const sourceIds = new Set();
  if (Array.isArray(payload.sources)) {
    for (const source of payload.sources) {
      if (!isRecord(source) || source.id === undefined) continue;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(source.id)) || sourceIds.has(String(source.id))) {
        issues.push('sources.id');
      } else {
        sourceIds.add(String(source.id));
      }
      if (source.bibliography !== undefined && !hasText(source.bibliography)) issues.push('sources.bibliography');
    }
  }

  const validateCitations = (citations, field) => {
    if (!Array.isArray(citations) || citations.length === 0) {
      issues.push(field);
      return;
    }
    for (const citation of citations) {
      if (!isRecord(citation) || !hasText(citation.sourceId) ||
        (citation.locator !== undefined && !hasText(citation.locator))) {
        issues.push(field);
      } else if (!sourceIds.has(citation.sourceId)) {
        issues.push(field + '.sourceId');
      }
    }
  };

  if (Array.isArray(payload.sections)) {
    for (const [sectionIndex, section] of payload.sections.entries()) {
      if (!isRecord(section) || section.paragraphCitations === undefined) continue;
      if (!Array.isArray(section.paragraphCitations) || !Array.isArray(section.paragraphs) ||
        section.paragraphCitations.length !== section.paragraphs.length) {
        issues.push('sections.paragraphCitations');
        continue;
      }
      section.paragraphCitations.forEach((refs, paragraphIndex) => {
        if (!Array.isArray(refs)) issues.push('sections.paragraphCitations');
        else refs.forEach((ref) => validateCitations([ref], 'sections.' + sectionIndex + '.paragraphCitations.' + paragraphIndex));
      });
    }
  }

  const validateItems = (field, predicate) => {
    if (payload[field] === undefined) return;
    if (!Array.isArray(payload[field])) {
      issues.push(field);
      return;
    }
    payload[field].forEach((item, index) => {
      if (!isRecord(item) || !predicate(item)) {
        issues.push(field);
        return;
      }
      validateCitations(item.citations, field + '.' + index + '.citations');
    });
  };

  validateItems('distinctions', (item) =>
    hasText(item.label) && hasText(item.title) && hasText(item.explanation) &&
    Array.isArray(item.citations) && item.citations.length > 0);
  validateItems('debates', (item) =>
    hasText(item.title) && hasText(item.position) && hasText(item.objection) &&
    hasText(item.response) && hasText(item.openQuestion) && Array.isArray(item.citations) && item.citations.length > 0);
  validateItems('editorialNotes', (item) =>
    hasText(item.label) && hasText(item.text) && Array.isArray(item.citations) && item.citations.length > 0);
  const relationTypes = new Set([
    'authored', 'discusses', 'developed', 'criticized', 'influenced', 'influenced-by',
    'associated-with', 'scholarly-debate', 'related-to', 'contrasts-with',
    'conceptually-overlaps', 'historically-connected',
  ]);
  validateItems('relationships', (item) =>
    ['philosopher', 'idea', 'work'].includes(String(item.targetKind)) &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(item.targetSlug ?? '')) && hasText(item.targetTitle) &&
    relationTypes.has(String(item.type)) && hasText(item.note) && Array.isArray(item.citations) && item.citations.length > 0);
  validateItems('recommendedReading', (item) =>
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(item.workSlug ?? '')) && hasText(item.note) &&
    Array.isArray(item.citations) && item.citations.length > 0);
}

function validateWorkEditorialPayload(payload, issues) {
  const sourceIds = new Set();
  if (Array.isArray(payload.sources)) {
    for (const source of payload.sources) {
      if (!isRecord(source) || source.id === undefined) continue;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(source.id)) || sourceIds.has(String(source.id))) issues.push('sources.id');
      else sourceIds.add(String(source.id));
      if (source.bibliography !== undefined && !hasText(source.bibliography)) issues.push('sources.bibliography');
    }
  }
  const validateCitations = (citations, field) => {
    if (!Array.isArray(citations) || citations.length === 0) { issues.push(field); return; }
    for (const citation of citations) {
      if (!isRecord(citation) || !hasText(citation.sourceId) || (citation.locator !== undefined && !hasText(citation.locator))) issues.push(field);
      else if (!sourceIds.has(citation.sourceId)) issues.push(field + '.sourceId');
    }
  };
  const validateParagraphGroups = (sections, field) => {
    if (!Array.isArray(sections)) return;
    for (const [sectionIndex, section] of sections.entries()) {
      if (!isRecord(section)) continue;
      if (section.paragraphCitations !== undefined) {
        if (!Array.isArray(section.paragraphCitations) || !Array.isArray(section.paragraphs) || section.paragraphCitations.length !== section.paragraphs.length) {
          issues.push(field + '.paragraphCitations');
        } else section.paragraphCitations.forEach((refs, paragraphIndex) => {
          if (!Array.isArray(refs)) issues.push(field + '.paragraphCitations');
          else if (refs.length) refs.forEach((ref) => validateCitations([ref], `${field}.${sectionIndex}.paragraphCitations.${paragraphIndex}`));
        });
      }
      if (section.subsections !== undefined) validateParagraphGroups(section.subsections, field + '.subsections');
    }
  };
  validateParagraphGroups(payload.sections, 'sections');

  if (payload.editorialClassification !== undefined && !hasText(payload.editorialClassification)) issues.push('editorialClassification');
  if (payload.editionNote !== undefined && !hasText(payload.editionNote)) issues.push('editionNote');
  if (payload.structure !== undefined) {
    if (!Array.isArray(payload.structure)) issues.push('structure');
    else payload.structure.forEach((part, index) => {
      if (!isRecord(part) || !hasText(part.label) || !hasText(part.description)) issues.push('structure');
      else validateCitations(part.citations, 'structure.' + index + '.citations');
    });
  }

  if (payload.readerCompanion !== undefined) {
    const guide = payload.readerCompanion;
    if (!isRecord(guide) || !hasText(guide.approach) || !Array.isArray(guide.guideposts) || guide.guideposts.length === 0 ||
        !Array.isArray(guide.questions) || guide.questions.length === 0) issues.push('readerCompanion');
    else {
      for (const [index, item] of guide.guideposts.entries()) {
        if (!isRecord(item) || !hasText(item.label) || !hasText(item.explanation)) issues.push('readerCompanion.guideposts');
        else validateCitations(item.citations, 'readerCompanion.guideposts.' + index + '.citations');
      }
      for (const [index, item] of guide.questions.entries()) {
        if (!isRecord(item) || !hasText(item.question) || !hasText(item.whyItMatters)) issues.push('readerCompanion.questions');
        else validateCitations(item.citations, 'readerCompanion.questions.' + index + '.citations');
      }
    }
  }

  if (payload.relatedEntries !== undefined) {
    if (!Array.isArray(payload.relatedEntries)) issues.push('relatedEntries');
    else payload.relatedEntries.forEach((relation, index) => {
      if (!isRecord(relation) || !['philosopher', 'idea', 'work'].includes(String(relation.targetKind)) ||
          !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(relation.targetSlug ?? '')) || !hasText(relation.targetTitle) ||
          !hasText(relation.relation) || !hasText(relation.note)) issues.push('relatedEntries');
      else validateCitations(relation.citations, 'relatedEntries.' + index + '.citations');
    });
  }
}

export function validateDraftPayload(kind, slug, payload) {
  const issues = [];
  const require = (value, field) => { if (!hasText(value)) issues.push(field); };
  const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
  if (!validKinds.has(kind) || !validSlug || !isRecord(payload)) return ['identity_or_payload.invalid'];

  if (kind === 'featured_quote') {
    for (const field of ['text', 'speaker', 'work', 'passage', 'translator', 'context']) require(payload[field], field);
    if (!isHttpsUrl(payload.sourceHref)) issues.push('sourceHref');
    if (typeof payload.philosopherHref !== 'string' || !/^\/philosophers\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(payload.philosopherHref)) issues.push('philosopherHref');
  } else {
    for (const field of ['title', 'summary']) require(payload[field], field);
    if (!Array.isArray(payload.sections) || payload.sections.length === 0 || payload.sections.some((section) =>
      !isRecord(section) || !hasText(section.heading) || !Array.isArray(section.paragraphs) ||
      section.paragraphs.length === 0 || section.paragraphs.some((paragraph) => !hasText(paragraph)))) issues.push('sections');
    if (!Array.isArray(payload.sources) || payload.sources.length === 0 || payload.sources.some((source) =>
      !isRecord(source) || !hasText(source.label) || !isHttpsUrl(source.href))) issues.push('sources');
    if (kind === 'idea') validateIdeaPayload(payload, issues);
    if (kind === 'philosopher') require(payload.lifespan, 'lifespan');
    if (kind === 'work') {
      for (const field of ['author', 'originalTitle', 'compositionDate', 'translator', 'readingLabel', 'rightsNote']) require(payload[field], field);
      if (!isHttpsUrl(payload.readingHref)) issues.push('readingHref');
      validateWorkEditorialPayload(payload, issues);
    }
  }

  const artwork = payload.artwork;
  if (!isRecord(artwork) || !hasText(artwork.kind) || !hasText(artwork.alt)) {
    issues.push('artwork');
  } else {
    const privateMedia = hasText(artwork.storagePath);
    if (privateMedia) {
      const validPath = artwork.storageBucket === 'content-drafts' &&
        /^drafts\/[0-9a-f-]{36}\/[a-z0-9-]+\/[a-z0-9-]+\.(?:jpg|png|webp)$/i.test(artwork.storagePath);
      if (!validPath) issues.push('artwork.storagePath');
      for (const field of ['creator', 'sourceTitle', 'license']) require(artwork[field], 'artwork.' + field);
      if (!isHttpsUrl(artwork.licenseHref)) issues.push('artwork.licenseHref');
      if (hasText(artwork.src) && !safeArtworkSource(artwork.src)) issues.push('artwork.src');
    } else if (!safeArtworkSource(artwork.src)) {
      issues.push('artwork.src');
    }
    if (artwork.kind === 'portrait') {
      for (const field of ['creator', 'sourceTitle', 'license']) require(artwork[field], 'artwork.' + field);
      if (!isHttpsUrl(artwork.licenseHref)) issues.push('artwork.licenseHref');
    } else if (artwork.kind === 'concept' || artwork.kind === 'cover') {
      require(artwork.credit, 'artwork.credit');
    } else {
      issues.push('artwork.kind');
    }
  }
  return issues;
}

export function createArtworkPromotion({ userId, kind, slug, versionNumber, payload }) {
  if (!isRecord(payload) || !isRecord(payload.artwork)) return null;
  const artwork = payload.artwork;
  if (typeof artwork.storagePath !== 'string' || artwork.storagePath.length === 0) return null;

  const userPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!userPattern.test(userId) || !validKinds.has(kind) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !Number.isInteger(versionNumber) || versionNumber < 1 || artwork.storageBucket !== 'content-drafts') {
    throw new Error('Invalid draft artwork reference.');
  }

  const sourceMatch = artwork.storagePath.match(
    new RegExp('^drafts/' + userId + '/' + slug + '/[a-z0-9-]+\\.(jpg|png|webp)$', 'i'),
  );
  if (!sourceMatch) throw new Error('Invalid draft artwork reference.');

  const extension = sourceMatch[1].toLowerCase();
  return {
    sourceBucket: 'content-drafts',
    sourcePath: artwork.storagePath,
    destinationBucket: 'content-published',
    destinationPath: `published/${kind}/${slug}/v${versionNumber}.${extension}`,
    artwork,
  };
}

export function createPublishedPayload(payload, publicArtworkUrl) {
  if (!isRecord(payload)) throw new Error('Content payload must be an object.');
  const published = structuredClone(payload);
  if (isRecord(published.artwork)) {
    if (typeof published.artwork.storagePath === 'string' && published.artwork.storagePath.length > 0) {
      let publicUrl;
      try {
        publicUrl = new URL(publicArtworkUrl);
      } catch {
        publicUrl = null;
      }
      const localHttpUrl = publicUrl?.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(publicUrl.hostname);
      if (!publicUrl || (publicUrl.protocol !== 'https:' && !localHttpUrl)) {
        throw new Error('A public URL is required for promoted artwork.');
      }
      published.artwork.src = publicUrl.href;
    }
    delete published.artwork.storagePath;
    delete published.artwork.storageBucket;
  }
  return published;
}

export function createPublicStorageUrl(requestUrl, bucket, path) {
  let request;
  try {
    request = new URL(requestUrl);
  } catch {
    throw new Error('A valid Edge Function request URL is required.');
  }
  const localHttpUrl = request.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(request.hostname);
  if ((request.protocol !== 'https:' && !localHttpUrl) || bucket !== 'content-published' ||
    typeof path !== 'string' || !path || path.split('/').some((part) => !part || part === '.' || part === '..')) {
    throw new Error('A safe public storage location is required.');
  }
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  return new URL(`/storage/v1/object/public/${bucket}/${encodedPath}`, request.origin).href;
}

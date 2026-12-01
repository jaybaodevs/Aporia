const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function collectCitations(value, path, sourceIds, issues) {
  if (!Array.isArray(value)) {
    issues.push({ path, code: 'citations.invalid' });
    return;
  }
  for (const [index, citation] of value.entries()) {
    if (!isRecord(citation) || !isText(citation.sourceId) ||
        (citation.locator !== undefined && !isText(citation.locator))) {
      issues.push({ path: `${path}.${index}`, code: 'citations.invalid' });
    } else if (!sourceIds.has(citation.sourceId)) {
      issues.push({ path: `${path}.${index}.sourceId`, code: 'citations.source_missing' });
    }
  }
}

function validateParagraphs(paragraphs, path, sourceIds, issues) {
  if (!Array.isArray(paragraphs) || paragraphs.length === 0) {
    issues.push({ path, code: 'paragraphs.required' });
    return;
  }
  for (const [index, paragraph] of paragraphs.entries()) {
    const itemPath = `${path}.${index}`;
    if (!isRecord(paragraph) || !isText(paragraph.text)) {
      issues.push({ path: itemPath, code: 'paragraph.invalid' });
      continue;
    }
    collectCitations(paragraph.citations, itemPath + '.citations', sourceIds, issues);
  }
}

export function validateWorkEditorialRecords(records, workSlugs, knownReferences) {
  const issues = [];
  if (!Array.isArray(records) || !Array.isArray(workSlugs) || !Array.isArray(knownReferences)) {
    return [{ path: 'records', code: 'records.invalid' }];
  }
  const knownWorks = new Set(workSlugs);
  const knownTargets = new Set(knownReferences);
  const seen = new Set();

  for (const [index, record] of records.entries()) {
    const path = `records.${index}`;
    if (!isRecord(record) || !isText(record.slug)) {
      issues.push({ path, code: 'record.invalid' });
      continue;
    }
    if (!slugPattern.test(record.slug) || !knownWorks.has(record.slug)) issues.push({ path: path + '.slug', code: 'slug.unknown' });
    if (seen.has(record.slug)) issues.push({ path: path + '.slug', code: 'slug.duplicate' });
    seen.add(record.slug);
    if (!isText(record.editorialClassification) || !isText(record.editionNote)) issues.push({ path, code: 'metadata.required' });

    const sourceIds = new Set();
    if (!Array.isArray(record.sources) || record.sources.length === 0) {
      issues.push({ path: path + '.sources', code: 'sources.required' });
    } else {
      record.sources.forEach((source, sourceIndex) => {
        const sourcePath = `${path}.sources.${sourceIndex}`;
        if (!isRecord(source) || !slugPattern.test(String(source.id ?? '')) || !isText(source.label) ||
            typeof source.href !== 'string' || !source.href.startsWith('https://')) {
          issues.push({ path: sourcePath, code: 'source.invalid' });
        } else if (sourceIds.has(source.id)) {
          issues.push({ path: sourcePath + '.id', code: 'source.duplicate' });
        } else sourceIds.add(source.id);
      });
    }

    if (!Array.isArray(record.sections) || record.sections.length < 2) {
      issues.push({ path: path + '.sections', code: 'sections.required' });
    } else {
      record.sections.forEach((section, sectionIndex) => {
        const sectionPath = `${path}.sections.${sectionIndex}`;
        if (!isRecord(section) || !isText(section.heading)) {
          issues.push({ path: sectionPath, code: 'section.invalid' });
          return;
        }
        validateParagraphs(section.paragraphs, sectionPath + '.paragraphs', sourceIds, issues);
        if (section.subsections !== undefined) {
          if (!Array.isArray(section.subsections)) issues.push({ path: sectionPath + '.subsections', code: 'subsections.invalid' });
          else section.subsections.forEach((subsection, subsectionIndex) => {
            const subsectionPath = `${sectionPath}.subsections.${subsectionIndex}`;
            if (!isRecord(subsection) || !isText(subsection.heading)) issues.push({ path: subsectionPath, code: 'subsection.invalid' });
            else validateParagraphs(subsection.paragraphs, subsectionPath + '.paragraphs', sourceIds, issues);
          });
        }
      });
    }

    if (!Array.isArray(record.structure) || record.structure.length === 0) {
      issues.push({ path: path + '.structure', code: 'structure.required' });
    } else record.structure.forEach((part, partIndex) => {
      const partPath = `${path}.structure.${partIndex}`;
      if (!isRecord(part) || !isText(part.label) || !isText(part.description)) issues.push({ path: partPath, code: 'structure.invalid' });
      else collectCitations(part.citations, partPath + '.citations', sourceIds, issues);
    });

    const companion = record.readerCompanion;
    if (!isRecord(companion) || !isText(companion.approach) || !Array.isArray(companion.guideposts) || !companion.guideposts.length ||
        !Array.isArray(companion.questions) || !companion.questions.length) {
      issues.push({ path: path + '.readerCompanion', code: 'readerCompanion.required' });
    } else {
      for (const [guideIndex, guide] of companion.guideposts.entries()) {
        const guidePath = `${path}.readerCompanion.guideposts.${guideIndex}`;
        if (!isRecord(guide) || !isText(guide.label) || !isText(guide.explanation)) issues.push({ path: guidePath, code: 'guidepost.invalid' });
        else collectCitations(guide.citations, guidePath + '.citations', sourceIds, issues);
      }
      for (const [questionIndex, question] of companion.questions.entries()) {
        const questionPath = `${path}.readerCompanion.questions.${questionIndex}`;
        if (!isRecord(question) || !isText(question.question) || !isText(question.whyItMatters)) issues.push({ path: questionPath, code: 'question.invalid' });
        else collectCitations(question.citations, questionPath + '.citations', sourceIds, issues);
      }
    }

    if (!Array.isArray(record.relatedEntries)) issues.push({ path: path + '.relatedEntries', code: 'relationships.invalid' });
    else record.relatedEntries.forEach((relation, relationIndex) => {
      const relationPath = `${path}.relatedEntries.${relationIndex}`;
      const target = isRecord(relation) ? relation.targetKind + ':' + relation.targetSlug : '';
      if (!isRecord(relation) || !['philosopher', 'idea', 'work'].includes(relation.targetKind) || !slugPattern.test(String(relation.targetSlug ?? '')) ||
          !isText(relation.targetTitle) || !isText(relation.relation) || !isText(relation.note)) {
        issues.push({ path: relationPath, code: 'relationship.invalid' });
      } else if (!knownTargets.has(target)) issues.push({ path: relationPath, code: 'relationship.target_missing' });
      if (isRecord(relation)) collectCitations(relation.citations, relationPath + '.citations', sourceIds, issues);
    });
  }
  return issues;
}

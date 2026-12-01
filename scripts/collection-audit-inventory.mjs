import { spawnSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';
import { readStaticContent } from './static-content-export.mjs';
import quoteExclusionsBySlug from '../resources/content/work-quote-exclusions.json' with { type: 'json' };
import { measureWorkArticleWords } from '../resources/js/content/work-word-count.ts';

const root = resolve();
const outputDirectory = resolve(root, 'docs/audits/collection-wide');
if (!outputDirectory.startsWith(root + sep)) throw new Error('Audit output must remain inside the project.');

const compile = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json'], {
  cwd: root,
  env: { ...process.env, APORIA_CONTENT_SOURCE: '' },
  stdio: 'inherit',
});
if (compile.error || compile.status !== 0) throw new Error('Could not compile the checked-in content catalog.');

const { entries, featuredQuotes } = await readStaticContent({ includeExpandedProfiles: true });
const require = createRequire(import.meta.url);
const { historicalPeriodForLifespan } = require(resolve(root, '.build/resources/js/content/philosopher-directory.js'));
const categories = ['philosopher', 'idea', 'work'];
const identity = (kind, slug) => `${kind}:${slug}`;
const byIdentity = new Map(entries.map((entry) => [identity(entry.kind, entry.slug), entry]));

function countArticleWords(entry) {
  const exclusions = quoteExclusionsBySlug[entry.slug] ?? [];
  const metrics = measureWorkArticleWords(entry.sections, exclusions);
  return {
    words: metrics.substantiveWordCount,
    rawWords: metrics.rawWordCount,
    quoteExclusions: exclusions.map((exclusion) => ({
      ...exclusion,
      sectionHeading: entry.sections[exclusion.sectionIndex]?.heading ?? '',
      matchedText: exclusion.phrase,
      words: exclusion.phrase.trim().split(/\s+/u).filter(Boolean).length,
    })),
  };
}

function sectionCount(entry) {
  return (entry.sections ?? []).reduce((total, section) => total + 1 + (section.subsections?.length ?? 0), 0);
}

function allCitations(entry) {
  const citations = [];
  const visit = (value) => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) return value.forEach(visit);
    if (Array.isArray(value.citations)) citations.push(...value.citations);
    if (Array.isArray(value.paragraphCitations)) citations.push(...value.paragraphCitations.flat());
    for (const [key, child] of Object.entries(value)) {
      if (key !== 'citations' && key !== 'paragraphCitations') visit(child);
    }
  };
  visit(entry);
  return citations.filter((citation) => citation && typeof citation.sourceId === 'string');
}

function sourceRole(source, entry) {
  const explicit = String(source.role ?? source.type ?? source.kind ?? '').toLowerCase();
  if (/primary/.test(explicit)) return 'primary';
  if (/scholar|secondary|peer/.test(explicit)) return 'scholarly';
  const href = String(source.href ?? '');
  if (entry.readingHref && href === entry.readingHref) return 'primary';
  let host = '';
  try { host = new URL(href).hostname.toLowerCase(); } catch { return 'unclassified'; }
  if (/(^|\.)plato\.stanford\.edu$|(^|\.)iep\.utm\.edu$|doi\.org$|jstor\.org$|cambridge\.org$|oxfordacademic\.com$|academic\.oup\.com$|philpapers\.org$/.test(host)) return 'scholarly';
  if (/(^|\.)gutenberg\.org$|(^|\.)classics\.mit\.edu$|(^|\.)perseus\.tufts\.edu$|(^|\.)wikisource\.org$|(^|\.)archive\.org$/.test(host)) return 'primary';
  return 'unclassified';
}

function artworkStatus(artwork) {
  if (!artwork || typeof artwork !== 'object') return 'missing';
  const present = (...keys) => keys.every((key) => typeof artwork[key] === 'string' && artwork[key].trim());
  if (artwork.kind === 'portrait') return present('src', 'alt', 'creator', 'sourceTitle', 'license', 'licenseHref') ? 'fields present; rights/image not externally reverified' : 'incomplete metadata fields';
  if (artwork.kind === 'concept') return present('src', 'alt', 'credit') ? 'original credit + alt present' : 'incomplete metadata fields';
  if (artwork.kind === 'cover') return present('src', 'alt', 'credit') ? 'original credit + alt present' : 'incomplete metadata fields';
  return 'unrecognized artwork kind';
}

function classification(entry) {
  if (entry.kind === 'philosopher') {
    const period = entry.lifespan ? historicalPeriodForLifespan(entry.lifespan) : null;
    return period ? period + ' (derived from lifespan ' + entry.lifespan + ')' : 'unclassified';
  }
  if (entry.kind === 'idea') return entry.category ?? entry.editorialClassification ?? 'not encoded';
  return entry.editorialClassification ?? 'not encoded';
}

function relatedRows(entry) {
  return entry.relationships ?? entry.relatedEntries ?? [];
}

const duplicateIdentities = new Set();
const identityCounts = new Map();
for (const entry of entries) identityCounts.set(identity(entry.kind, entry.slug), (identityCounts.get(identity(entry.kind, entry.slug)) ?? 0) + 1);
for (const [key, count] of identityCounts) if (count > 1) duplicateIdentities.add(key);

const records = entries.map((entry) => {
  const sources = Array.isArray(entry.sources) ? entry.sources : [];
  const roles = sources.reduce((counts, source) => {
    const role = sourceRole(source, entry);
    counts[role] = (counts[role] ?? 0) + 1;
    return counts;
  }, {});
  const sourceIds = new Set(sources.map((source) => source.id).filter((id) => typeof id === 'string'));
  const missingCitations = allCitations(entry).filter((citation) => !sourceIds.has(citation.sourceId));
  const brokenRelations = relatedRows(entry).filter((relation) => !byIdentity.has(identity(relation.targetKind, relation.targetSlug)));
  const badTitleRelations = relatedRows(entry).filter((relation) => {
    const target = byIdentity.get(identity(relation.targetKind, relation.targetSlug));
    return target && relation.targetTitle && target.title !== relation.targetTitle;
  });
  const articleAudit = countArticleWords(entry);
  const articleWords = articleAudit.words;
  const rate = entry.kind === 'work' ? 250 : 210;
  const art = entry.artwork;
  const artworkSource = art?.kind === 'portrait' ? art.src : art?.src;
  return {
    id: identity(entry.kind, entry.slug),
    kind: entry.kind,
    slug: entry.slug,
    title: entry.title,
    classification: classification(entry),
    substantiveSectionWords: articleWords,
    rawSectionWords: articleAudit.rawWords,
    directQuoteWordsExcluded: articleAudit.quoteExclusions.reduce((total, exclusion) => total + exclusion.words, 0),
    directQuoteExclusions: articleAudit.quoteExclusions,
    readingMinutesAtProjectRate: Math.max(1, Math.ceil(articleWords / rate)),
    readingRate: `${rate} wpm${entry.kind === 'philosopher' ? ' (report estimate; profile does not display a read-time value)' : ''}`,
    articleSections: sectionCount(entry),
    sources: sources.length,
    primaryRefsHeuristic: roles.primary ?? 0,
    scholarlyRefsHeuristic: roles.scholarly ?? 0,
    unclassifiedRefs: roles.unclassified ?? 0,
    relationshipCount: relatedRows(entry).length,
    artwork: artworkStatus(art),
    artworkSrc: artworkSource ?? '',
    duplicateIdentity: duplicateIdentities.has(identity(entry.kind, entry.slug)),
    unresolvedCitationSourceIds: missingCitations.map((citation) => citation.sourceId),
    brokenRelationshipTargets: brokenRelations.map((relation) => `${relation.targetKind}:${relation.targetSlug}`),
    mismatchedRelationshipTitles: badTitleRelations.map((relation) => `${relation.targetKind}:${relation.targetSlug} (${relation.targetTitle})`),
    localDraftStatus: 'not represented in authored static record',
    hostedPublicationStatus: 'unverified; production catalog not queried',
    lastRevision: 'not available from local content record; dirty/untracked files have no revision object',
    raw: entry,
  };
});

function percentile(values, percentileValue) {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return 0;
  const position = (sorted.length - 1) * percentileValue;
  const base = Math.floor(position);
  const remainder = position - base;
  return sorted[base + 1] === undefined ? sorted[base] : sorted[base] + remainder * (sorted[base + 1] - sorted[base]);
}

const kindMetrics = Object.fromEntries(categories.map((kind) => {
  const scoped = records.filter((record) => record.kind === kind);
  const words = scoped.map((record) => record.substantiveSectionWords);
  const total = words.reduce((sum, wordCount) => sum + wordCount, 0);
  return [kind, {
    count: scoped.length,
    totalWords: total,
    averageWords: scoped.length ? total / scoped.length : 0,
    medianWords: percentile(words, 0.5),
    minimumWords: words.length ? Math.min(...words) : 0,
    maximumWords: words.length ? Math.max(...words) : 0,
    libraryAtOrAbove5000: kind === 'work' ? scoped.filter((record) => record.substantiveSectionWords >= 5000).length : undefined,
  }];
}));

const relations = [];
for (const entry of entries) {
  for (const relation of relatedRows(entry)) {
    const targetKey = identity(relation.targetKind, relation.targetSlug);
    relations.push({
      source: identity(entry.kind, entry.slug),
      target: targetKey,
      targetExists: byIdentity.has(targetKey),
      targetTitle: relation.targetTitle ?? '',
      type: relation.type ?? relation.relation ?? 'untyped',
      note: relation.note ?? '',
      citations: (relation.citations ?? []).map(({ sourceId, locator }) => ({ sourceId, locator: locator ?? '' })),
      direction: 'stored as source-record → target-record; symmetric/directed semantics are not explicitly encoded',
      editorialStatus: 'claim-level relationship verification not established by static structure',
    });
  }
}

const workRecords = records.filter((record) => record.kind === 'work');
const workWords = workRecords.map((record) => record.substantiveSectionWords);
const overallIssues = {
  duplicateIdentities: [...duplicateIdentities],
  unresolvedCitationSources: records.flatMap((record) => record.unresolvedCitationSourceIds.map((sourceId) => ({ record: record.id, sourceId }))),
  brokenRelationshipTargets: records.flatMap((record) => record.brokenRelationshipTargets.map((target) => ({ record: record.id, target }))),
  mismatchedRelationshipTitles: records.flatMap((record) => record.mismatchedRelationshipTitles.map((target) => ({ record: record.id, target }))),
  worksBelow5000: records.filter((record) => record.kind === 'work' && record.substantiveSectionWords < 5000).map((record) => ({ record: record.id, words: record.substantiveSectionWords })),
};

const report = {
  scope: 'checked-in authored static catalog; includes current philosopher expansion payloads',
  generatedAt: new Date().toISOString(),
  recordCount: records.length,
  collectionCounts: kindMetrics,
  workStats: {
    total: workRecords.length,
    totalSubstantiveSectionWords: workWords.reduce((sum, count) => sum + count, 0),
    totalRawSectionWords: workRecords.reduce((sum, record) => sum + record.rawSectionWords, 0),
    averageWords: workWords.reduce((sum, count) => sum + count, 0) / (workWords.length || 1),
    medianWords: percentile(workWords, 0.5),
    minimumWords: Math.min(...workWords),
    maximumWords: Math.max(...workWords),
    atOrAbove5000: workRecords.filter((record) => record.substantiveSectionWords >= 5000).length,
    below5000: workRecords.filter((record) => record.substantiveSectionWords < 5000).length,
  },
  featuredQuotes: featuredQuotes.map(({ slug, speaker, text, work, passage, translator, sourceHref, philosopherHref }) => ({ slug, speaker, text, work, passage, translator, sourceHref, philosopherHref })),
  relationships: relations,
  issues: overallIssues,
  records: records.map(({ raw, ...record }) => record),
};

function md(value) { return String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', ' '); }
function recordTable(kind) {
  const scoped = records.filter((record) => record.kind === kind);
  const rows = scoped.map((record) => {
    const roles = `P ${record.primaryRefsHeuristic} / S ${record.scholarlyRefsHeuristic} / ? ${record.unclassifiedRefs}`;
    const art = `${record.artwork}${record.artworkSrc ? `; ${record.artworkSrc}` : ''}`;
    const ids = record.id;
    return `| ${md(ids)} | ${md(record.title)} / ${md(record.slug)} | ${md(record.classification)} | ${record.substantiveSectionWords.toLocaleString('en-US')} / ${record.readingMinutesAtProjectRate} min | ${record.articleSections} | ${roles} (${record.sources} total) | ${record.relationshipCount} | ${md(art)} | Local draft: not encoded; hosted publication: unverified; revision: unavailable |`;
  });
  return [
    `## ${kind === 'idea' ? 'Ideas' : kind === 'work' ? 'Library works' : 'Philosophers'} (${scoped.length})`,
    '',
    '| Local record key* | Title / slug | Period or classification | Body words / estimate | Sections + subsections | Primary / scholarly / unclassified references† | Relationships | Artwork and source | Draft / publication / revision |',
    '|---|---|---|---:|---:|---:|---:|---|---|',
    ...rows,
    '',
  ].join('\n');
}

const stats = report.workStats;
const inventoryMarkdown = [
  '# Collection Inventory — 2026-11-30 audit',
  '',
  `Generated from ${report.scope}. This is a local authored-source inventory, not a live hosted catalog snapshot.`,
  '',
  '## Counting and identity method',
  '',
  '- Local record keys are `kind:slug`, because the authored static files do not contain Supabase `content_items` UUIDs.',
  '- Article-body words count only unique paragraph text under authored article sections and subsections. The record summary, headings, navigation, bibliography, citations, related records, metadata, source credits, duplicate exact paragraphs, and explicitly marked quoted paragraphs are excluded. Whitespace-delimited tokens are used. The Library count also removes five manually identified direct quotation spans, listed with section, paragraph, source ID, and locator in `library.md`; short technical terms, scare quotes, and titles remain counted.',
  '- Reading estimates use the project conventions: 210 words/minute for Ideas and a reporting estimate for philosophers (profiles do not currently show an article reading time); 250 words/minute for Library works.',
  '- Primary/scholarly role counts are heuristic metadata counts, not claim support verification. A `?` means source type was not identifiable by explicit metadata or the limited domain/read-link rules. A nonzero count is not evidence that the source was opened or supports a claim.',
  '- Publication/draft status and hosted version/revision metadata are not in the local authored records. Production was not queried; statuses therefore remain unverified.',
  '',
  '## Actual source metrics',
  '',
  `- Total authored records: **${records.length}** (${categories.map((kind) => `${kindMetrics[kind].count} ${kind}`).join(', ')}).`,
  `- Library: **${stats.total}** works; **${stats.totalSubstantiveSectionWords.toLocaleString('en-US')}** article-body words; mean **${stats.averageWords.toFixed(1)}**, median **${stats.medianWords.toFixed(1)}**, minimum **${stats.minimumWords.toLocaleString('en-US')}**, maximum **${stats.maximumWords.toLocaleString('en-US')}**; **${stats.atOrAbove5000}/30** meet the 5,000-word threshold by this count; **${stats.below5000}** fall below it.`,
  `- Duplicate local identities: ${overallIssues.duplicateIdentities.length}; unresolved source IDs: ${overallIssues.unresolvedCitationSources.length}; broken relationship targets: ${overallIssues.brokenRelationshipTargets.length}; relationship target-title mismatches: ${overallIssues.mismatchedRelationshipTitles.length}.`,
  `- Homepage quote entries in the local authored catalog: **${featuredQuotes.length}**. Their individual wording, attribution, and passage support require separate source inspection in the editorial audit.`,
  '',
  '## Record inventory',
  '',
  ...categories.map(recordTable),
  '## Status limitations',
  '',
  '- No local row indicates whether each record is currently a private draft, a published hosted version, or which version is live. Read-only production access was not configured or used for this audit.',
  '- Static record keys are reproducible identifiers only. Supabase UUIDs and version numbers must be joined from the hosted `content_items` and `content_versions` tables to satisfy production-level identity/revision inventory.',
  '- Artwork checks in this report concern required metadata fields and local paths only. Image retrieval, correct record association, source-file license evidence, and display fallback are covered separately in Technical QA and remain unverified unless explicitly stated there.',
  '',
].join('\n');

const relationLines = relations.map((relation, index) => {
  const refs = relation.citations.length ? relation.citations.map((citation) => `${citation.sourceId}${citation.locator ? ` @ ${citation.locator}` : ''}`).join(', ') : 'none';
  return `| REL-${String(index + 1).padStart(3, '0')} | ${md(relation.source)} | ${md(relation.target)}${relation.targetExists ? '' : ' **MISSING**'} | ${md(relation.type)} | ${refs} | ${md(relation.note)} | source → target; semantic direction not typed | ${relation.editorialStatus} |`;
});
const relationMarkdown = [
  '# Relationship Integrity — 2026-11-30 audit',
  '',
  `Generated structurally from ${relations.length} stored relation records in the checked-in authored catalog. No hosted draft/published distinction was available.`,
  '',
  '## Relationship model findings',
  '',
  '- Philosopher and Idea records use `targetKind`, `targetSlug`, `targetTitle`, `type`, `note`, and `citations`.',
  '- Work records instead use `targetKind`, `targetSlug`, `targetTitle`, free-form `relation`, `note`, and `citations`. Relation labels therefore do not share a closed enum across all three collections.',
  '- All stored links are represented as an owning record pointing to a target. The payload does not encode whether a relation is directed or symmetric, nor a verification/editorial-review status. Citations can be syntactically linked to source IDs, but that alone does not prove the historical or conceptual claim.',
  '- A future knowledge network should require typed directionality, a normalized relation vocabulary, evidence and verification status, and explicit handling of reciprocal/symmetric links. This audit does not introduce that schema.',
  '',
  `## Structural results`,
  '',
  `- Relation rows: ${relations.length}. Broken targets: ${overallIssues.brokenRelationshipTargets.length}. Mismatched cached target titles: ${overallIssues.mismatchedRelationshipTitles.length}.`,
  '- Every row below is structurally present in local authored data; its editorial claim is **unverified** until the cited source passage and the specific relationship are checked.',
  '',
  '| Issue ID | Source | Target | Stored relation | Cited source IDs | Editorial explanation | Direction model | Review status |',
  '|---|---|---|---|---|---|---|---|',
  ...relationLines,
  '',
  '## Missing or stale references',
  '',
  ...(overallIssues.brokenRelationshipTargets.length ? overallIssues.brokenRelationshipTargets.map((item) => `- **Broken target:** ${item.record} → ${item.target}.`) : ['- No broken targets found in the checked-in local catalog.']),
  ...(overallIssues.mismatchedRelationshipTitles.length ? overallIssues.mismatchedRelationshipTitles.map((item) => `- **Target title differs from canonical title:** ${item.record} → ${item.target}.`) : ['- No cached target-title mismatches found in the checked-in local catalog.']),
  ...(overallIssues.unresolvedCitationSources.length ? overallIssues.unresolvedCitationSources.map((item) => `- **Citation source ID missing:** ${item.record} refers to '${item.sourceId}'.`) : ['- No unresolved source IDs found in the structured citation references checked by this generator.']),
  '',
  '## Limitations',
  '',
  '- These are structural checks only. No relationship is considered historically verified just because a citation ID exists.',
  '- Production-only draft/published links and version relationships were not inspected.',
  '',
].join('\n');

await mkdir(outputDirectory, { recursive: true });
await writeFile(resolve(outputDirectory, 'record-inventory.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
await writeFile(resolve(outputDirectory, 'collection-inventory.md'), inventoryMarkdown, 'utf8');
await writeFile(resolve(outputDirectory, 'relationship-integrity.md'), relationMarkdown, 'utf8');
process.stdout.write(JSON.stringify({ recordCount: records.length, collectionCounts: kindMetrics, workStats: report.workStats, quoteCount: featuredQuotes.length, relationCount: relations.length, structuralIssues: overallIssues }, null, 2) + '\n');

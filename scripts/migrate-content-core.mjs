import { validateDraftPayload } from '../supabase/functions/_shared/publish-content-core.mjs';

const entryKinds = new Set(['philosopher', 'idea', 'work']);

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
  }
  return value;
}

function isSamePayload(left, right) {
  return JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
}

function normalizeEntryRecords(entries) {
  if (!Array.isArray(entries)) throw new Error('Content export must contain an entry array.');
  return entries.map((entry) => {
    if (!entry || !entryKinds.has(entry.kind) || typeof entry.slug !== 'string') {
      throw new Error('Content export contains an invalid entry identity.');
    }
    const { kind, slug, ...payload } = structuredClone(entry);
    const issues = validateDraftPayload(kind, slug, payload);
    if (issues.length) throw new Error('Invalid static ' + kind + ' content for ' + slug + '.');
    return { kind, slug, payload };
  });
}

export function normalizeExpandedProfileRecords(profileRecords) {
  if (!Array.isArray(profileRecords)) throw new Error('Expanded profile export must contain an entry array.');
  const entries = profileRecords.map((record) => {
    if (!record || record.kind !== 'philosopher' || typeof record.slug !== 'string' || !record.payload || typeof record.payload !== 'object') {
      throw new Error('Expanded profile export contains an invalid philosopher identity.');
    }
    return { kind: record.kind, slug: record.slug, ...structuredClone(record.payload) };
  });
  return normalizeEntryRecords(entries);
}

export function mergeExpandedProfiles(entries, profileRecords) {
  if (!Array.isArray(entries) || !Array.isArray(profileRecords)) {
    throw new Error('Expanded profile merge requires entry and profile arrays.');
  }
  const merged = entries.map((entry) => structuredClone(entry));
  const seen = new Set();
  for (const record of profileRecords) {
    if (!record || record.kind !== 'philosopher' || typeof record.slug !== 'string' || !record.payload || typeof record.payload !== 'object') {
      throw new Error('Expanded profile source contains an invalid philosopher record.');
    }
    if (seen.has(record.slug)) throw new Error('Expanded profile source contains duplicate slug ' + record.slug + '.');
    seen.add(record.slug);
    const index = merged.findIndex((entry) => entry.kind === 'philosopher' && entry.slug === record.slug);
    if (index < 0) throw new Error('Expanded profile does not match an existing philosopher: ' + record.slug + '.');
    merged[index] = { kind: 'philosopher', slug: record.slug, ...structuredClone(record.payload) };
  }
  return merged;
}

export function normalizeMigrationRecords(entries, featuredQuotes) {
  const records = normalizeEntryRecords(entries);

  if (!Array.isArray(featuredQuotes) || featuredQuotes.length === 0) {
    throw new Error('Static content export is missing the featured quote.');
  }
  for (const quote of featuredQuotes) {
    if (!quote || typeof quote.slug !== 'string') throw new Error('Static featured quote is missing a slug.');
    const quotePayload = structuredClone(quote);
    delete quotePayload.slug;
    const quoteSlug = quote.slug;
    const quoteIssues = validateDraftPayload('featured_quote', quoteSlug, quotePayload);
    if (quoteIssues.length) throw new Error('Invalid static featured quote content for ' + quoteSlug + '.');
    records.push({ kind: 'featured_quote', slug: quoteSlug, payload: quotePayload });
  }

  const identities = new Set();
  for (const record of records) {
    const identity = record.kind + ':' + record.slug;
    if (identities.has(identity)) throw new Error('Static content export contains duplicate identity ' + identity + '.');
    identities.add(identity);
  }
  return records;
}

export function migrationAction(existingVersion, payload) {
  if (!existingVersion) return 'save_new_draft';
  if (existingVersion.status === 'published' && isSamePayload(existingVersion.payload, payload)) return 'skip';
  if (existingVersion.status === 'draft' && isSamePayload(existingVersion.payload, payload)) return 'publish_existing_draft';
  return 'save_new_draft';
}

export function planHostedImport(payload, versions, { replacePublished = false, requireExistingDraft = false } = {}) {
  if (requireExistingDraft) {
    const drafts = versions.filter((version) => version.status === 'draft');
    if (drafts.length > 1) return { action: 'conflict' };
    if (drafts.length === 1) {
      return migrationAction(drafts[0], payload) === 'publish_existing_draft'
        ? { action: 'publish_existing_draft' }
        : { action: 'conflict' };
    }

    const latestPublished = versions.find((version) => version.status === 'published');
    return latestPublished && migrationAction(latestPublished, payload) === 'skip'
      ? { action: 'skip' }
      : { action: 'conflict' };
  }

  const latestPublished = versions.find((version) => version.status === 'published');
  if (latestPublished) {
    const publishedAction = migrationAction(latestPublished, payload);
    if (publishedAction === 'skip') return { action: 'skip' };
    if (!replacePublished) return { action: 'conflict' };

    const existingDraft = versions.find((version) => version.status === 'draft');
    if (!existingDraft) return { action: 'save_new_draft' };
    return { action: migrationAction(existingDraft, payload) === 'publish_existing_draft' ? 'publish_existing_draft' : 'conflict' };
  }

  const existingDraft = versions.find((version) => version.status === 'draft');
  if (existingDraft) {
    return { action: migrationAction(existingDraft, payload) === 'publish_existing_draft' ? 'publish_existing_draft' : 'conflict' };
  }

  return { action: 'save_new_draft' };
}

export function planIdeaDraftSync(payload, versions) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Array.isArray(versions)) {
    throw new Error('Idea draft sync requires a content payload and version list.');
  }

  const existingDraft = versions.find((version) => version.status === 'draft');
  if (existingDraft) {
    return { action: isSamePayload(existingDraft.payload, payload) ? 'skip' : 'conflict' };
  }

  const latestPublished = versions.find((version) => version.status === 'published');
  if (latestPublished && isSamePayload(latestPublished.payload, payload)) return { action: 'skip' };

  return { action: 'save_new_draft' };
}

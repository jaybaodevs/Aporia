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

export function verifyPublishedPayload(payload, versions) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Array.isArray(versions)) return false;
  if (versions.some((version) => version?.status === 'draft')) return false;
  const publishedVersions = versions.filter((version) => version?.status === 'published');
  return publishedVersions.length === 1 && isSamePayload(publishedVersions[0].payload, payload);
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

export function planAuthoredExpansionPublish(payload, versions) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Array.isArray(versions)) {
    throw new Error('Authored publication requires a content payload and version list.');
  }
  const published = versions.filter((version) => version.status === 'published');
  if (published.length > 1) return { action: 'conflict' };
  const drafts = versions.filter((version) => version.status === 'draft');
  if (drafts.length > 1) return { action: 'conflict' };
  if (drafts.length === 1) {
    return isSamePayload(drafts[0].payload, payload)
      ? { action: 'publish_existing_draft' }
      : { action: 'conflict' };
  }
  if (published.length === 1 && isSamePayload(published[0].payload, payload)) return { action: 'skip' };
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

export function selectExpandedWorkRecords(records, expandedSlugs) {
  if (!Array.isArray(records) || !Array.isArray(expandedSlugs) || expandedSlugs.length === 0) {
    throw new Error('Expanded work draft selection requires work records and at least one editorial slug.');
  }
  const expectedSlugs = new Set();
  for (const slug of expandedSlugs) {
    if (typeof slug !== 'string' || !slug.trim()) throw new Error('Expanded work source contains an invalid slug.');
    if (expectedSlugs.has(slug)) throw new Error('Expanded work source contains duplicate slug ' + slug + '.');
    expectedSlugs.add(slug);
  }

  const selected = [];
  for (const slug of expandedSlugs) {
    const matches = records.filter((record) => record?.kind === 'work' && record.slug === slug);
    if (matches.length > 1) throw new Error('Expanded work catalog contains duplicate identity ' + slug + '.');
    if (matches.length === 0) throw new Error('Expanded work source is missing from the existing catalog: ' + slug + '.');
    selected.push(matches[0]);
  }
  return selected;
}

export function selectAuthoredExpansionRecords({ profiles, ideas, works, manifest } = {}) {
  const groups = [
    ['philosopher', profiles],
    ['idea', ideas],
    ['work', works],
  ];
  const identities = new Set();
  const recordsByIdentity = new Map();

  for (const [kind, records] of groups) {
    if (!Array.isArray(records) || records.length === 0) {
      throw new Error('Authored ' + kind + ' expansion set is empty or invalid.');
    }
    for (const record of records) {
      if (record?.kind !== kind || typeof record.slug !== 'string' || !record.slug.trim()
        || !record.payload || typeof record.payload !== 'object' || Array.isArray(record.payload)) {
        throw new Error('Authored ' + kind + ' expansion contains an invalid record identity.');
      }
      const identity = kind + ':' + record.slug;
      if (identities.has(identity)) throw new Error('Authored expansion contains duplicate identity ' + identity + '.');
      identities.add(identity);
      recordsByIdentity.set(identity, record);
    }
  }
  if (!Array.isArray(manifest) || manifest.length === 0) throw new Error('Authored publication manifest is empty or invalid.');
  const manifestIdentities = new Set();
  return manifest.map((item) => {
    if (!item || !['philosopher', 'idea', 'work'].includes(item.kind) || typeof item.slug !== 'string' || !item.slug.trim()) {
      throw new Error('Authored publication manifest contains an invalid identity.');
    }
    const identity = item.kind + ':' + item.slug;
    if (manifestIdentities.has(identity)) throw new Error('Authored publication manifest contains duplicate identity ' + identity + '.');
    manifestIdentities.add(identity);
    const record = recordsByIdentity.get(identity);
    if (!record) throw new Error('Authored publication manifest references a missing expansion: ' + identity + '.');
    return record;
  });
}

export function planWorkDraftSync(payload, versions) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Array.isArray(versions)) {
    throw new Error('Work draft sync requires a content payload and version list.');
  }

  const drafts = versions.filter((version) => version.status === 'draft');
  if (drafts.length > 1) return { action: 'conflict' };
  if (drafts.length === 1) {
    return { action: isSamePayload(drafts[0].payload, payload) ? 'skip' : 'conflict' };
  }

  const latestPublished = versions.find((version) => version.status === 'published');
  if (latestPublished && isSamePayload(latestPublished.payload, payload)) return { action: 'skip' };
  return { action: 'save_new_draft' };
}

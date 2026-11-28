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

export function normalizeMigrationRecords(entries, featuredQuotes) {
  if (!Array.isArray(entries)) throw new Error('Static content export must contain an entry array.');
  const records = entries.map((entry) => {
    if (!entry || !entryKinds.has(entry.kind) || typeof entry.slug !== 'string') {
      throw new Error('Static content export contains an invalid entry identity.');
    }
    const { kind, slug, ...payload } = structuredClone(entry);
    const issues = validateDraftPayload(kind, slug, payload);
    if (issues.length) throw new Error('Invalid static ' + kind + ' content for ' + slug + '.');
    return { kind, slug, payload };
  });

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

export function planHostedImport(payload, versions) {
  const latestPublished = versions.find((version) => version.status === 'published');
  if (latestPublished) {
    return { action: migrationAction(latestPublished, payload) === 'skip' ? 'skip' : 'conflict' };
  }

  const existingDraft = versions.find((version) => version.status === 'draft');
  if (existingDraft) {
    return { action: migrationAction(existingDraft, payload) === 'publish_existing_draft' ? 'publish_existing_draft' : 'conflict' };
  }

  return { action: 'save_new_draft' };
}

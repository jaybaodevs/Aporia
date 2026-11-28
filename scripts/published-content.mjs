import { validateDraftPayload } from '../supabase/functions/_shared/publish-content-core.mjs';

const supportedKinds = new Set(['philosopher', 'idea', 'work', 'featured_quote']);
const entryKinds = new Set(['philosopher', 'idea', 'work']);

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validatePublishedPayload(kind, slug, payload) {
  if (isRecord(payload.artwork) && ('storagePath' in payload.artwork || 'storageBucket' in payload.artwork)) {
    return ['private_media_reference'];
  }
  return validateDraftPayload(kind, slug, payload);
}

function routePath(entry) {
  if (entry.kind === 'philosopher') return '/philosophers/' + entry.slug + '/';
  if (entry.kind === 'idea') return '/ideas/' + entry.slug + '/';
  return '/library/works/' + entry.slug + '/';
}

export function publishedRoutePaths(entries) {
  return entries.map(routePath);
}

function validateConfiguration(url, publishableKey) {
  if (typeof url !== 'string' || typeof publishableKey !== 'string' || publishableKey.length < 8) {
    throw new Error('Supabase published-content build settings are missing.');
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('The Supabase project URL is invalid.');
  }
  const localHttpUrl = parsed.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(parsed.hostname);
  if (parsed.protocol !== 'https:' && !localHttpUrl) {
    throw new Error('Supabase content must be fetched over HTTPS outside local development.');
  }
  return parsed.origin;
}

export async function loadPublishedContent({ url, publishableKey, fetchImpl = fetch }) {
  const projectUrl = validateConfiguration(url, publishableKey);
  const endpoint = new URL('/rest/v1/content_versions', projectUrl);
  endpoint.searchParams.set('select', 'version_number,status,payload,content_items!inner(kind,slug,created_at)');
  endpoint.searchParams.set('status', 'eq.published');
  endpoint.searchParams.set('order', 'content_item_id.asc,version_number.desc');

  let response;
  try {
    response = await fetchImpl(endpoint, {
      headers: { apikey: publishableKey, Accept: 'application/json' },
    });
  } catch {
    throw new Error('Could not reach Supabase while building published content.');
  }
  if (!response.ok) {
    let serverError;
    try {
      const body = await response.json();
      if (isRecord(body)) {
        const code = typeof body.code === 'string' ? body.code.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) : '';
        const message = typeof body.message === 'string' ? body.message.replace(/[\r\n\t]/g, ' ').slice(0, 240) : '';
        serverError = [code, message].filter(Boolean).join(': ');
      }
    } catch {
      // Keep the generic HTTP error when Supabase does not return JSON.
    }
    throw new Error('Supabase returned HTTP ' + response.status + ' while loading published content.' +
      (serverError ? ' ' + serverError : ''));
  }

  let rows;
  try {
    rows = await response.json();
  } catch {
    throw new Error('Supabase returned malformed published content data.');
  }
  if (!Array.isArray(rows)) throw new Error('Supabase returned malformed published content data.');

  const seenItems = new Set();
  const entries = [];
  const featuredQuotes = [];
  for (const row of rows) {
    if (!isRecord(row) || row.status !== 'published') continue;
    const item = row.content_items;
    if (!isRecord(item) || !supportedKinds.has(item.kind) || typeof item.slug !== 'string') {
      throw new Error('Supabase contains a published row with an invalid content identity.');
    }
    if (!Number.isInteger(row.version_number) || row.version_number < 1 || !isRecord(row.payload)) {
      throw new Error('Supabase contains invalid published content.');
    }

    const itemKey = item.kind + ':' + item.slug;
    if (seenItems.has(itemKey)) throw new Error('Supabase contains duplicate published content identities.');
    seenItems.add(itemKey);

    const legacyQuote = item.kind === 'featured_quote' && item.slug === 'featured-quote' &&
      row.payload.speaker === 'Socrates, as represented by Plato' && !row.payload.philosopherHref
      ? { ...row.payload, philosopherHref: '/philosophers/socrates/' }
      : row.payload;
    const issues = validatePublishedPayload(item.kind, item.slug, legacyQuote);
    if (issues.length) throw new Error('Supabase contains invalid published content for ' + itemKey + '.');
    if (item.kind === 'featured_quote' &&
      (typeof legacyQuote.philosopherHref !== 'string' || !/^\/philosophers\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(legacyQuote.philosopherHref))) {
      throw new Error('Supabase contains invalid philosopher profile destination for ' + itemKey + '.');
    }

    const normalized = { ...legacyQuote, kind: item.kind, slug: item.slug };
    if (item.kind === 'featured_quote') {
      featuredQuotes.push(normalized);
    } else if (entryKinds.has(item.kind)) {
      entries.push(normalized);
    }
  }

  if (entries.length === 0 && featuredQuotes.length === 0) {
    throw new Error('Supabase returned no published content rows.');
  }

  entries.sort((left, right) => {
    const createdAtLeft = rows.find((row) => row.content_items?.kind === left.kind && row.content_items?.slug === left.slug)?.content_items?.created_at ?? '';
    const createdAtRight = rows.find((row) => row.content_items?.kind === right.kind && row.content_items?.slug === right.slug)?.content_items?.created_at ?? '';
    return String(createdAtLeft).localeCompare(String(createdAtRight)) || routePath(left).localeCompare(routePath(right));
  });
  featuredQuotes.sort((left, right) => left.slug.localeCompare(right.slug));
  return { entries, featuredQuotes };
}

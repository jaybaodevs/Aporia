const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function createLocalProfileOverride(record) {
  if (!record || record.kind !== 'philosopher') throw new Error('Local profile override accepts a philosopher entry only.');
  if (typeof record.slug !== 'string' || !slugPattern.test(record.slug)) throw new Error('Entry must have a valid slug.');
  if (!record.payload || typeof record.payload !== 'object' || Array.isArray(record.payload)) {
    throw new Error('Entry must contain a payload object.');
  }

  return { ...record.payload, kind: 'philosopher', slug: record.slug };
}

export function localProfileHref(slug) {
  if (typeof slug !== 'string' || !slugPattern.test(slug)) throw new Error('Entry must have a valid slug.');
  return `/philosophers/${slug}/`;
}

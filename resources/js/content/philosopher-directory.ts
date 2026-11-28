import type { PhilosopherEntry } from './library';

export const historicalPeriods = [
  { value: 'ancient', label: 'Ancient' },
  { value: 'late-antiquity', label: 'Late Antiquity' },
  { value: 'medieval', label: 'Medieval' },
  { value: 'early-modern', label: 'Early Modern' },
  { value: 'modern', label: 'Modern' },
  { value: 'contemporary', label: 'Contemporary' },
] as const;

export type HistoricalPeriod = (typeof historicalPeriods)[number]['value'];
export type PhilosopherSort = 'curated' | 'name-asc' | 'name-desc' | 'oldest' | 'newest';

export function birthYearFromLifespan(lifespan: string): number | null {
  const century = lifespan.match(/\b(?:(early|middle|mid|late)\s+)?(\d{1,2})(?:st|nd|rd|th)\s+century\s+(BCE|CE)\b/i);
  if (century) {
    const ordinal = Number(century[2]);
    const modifier = century[1]?.toLowerCase();
    const isBce = century[3].toUpperCase() === 'BCE';
    const midpoint = isBce ? ordinal * 100 - 50 : (ordinal - 1) * 100 + 50;
    const offset = modifier === 'early' ? 25 : modifier === 'late' ? -25 : 0;
    const estimate = midpoint + (isBce ? offset : -offset);
    return isBce ? -estimate : estimate;
  }

  const range = lifespan.match(/(?:c\.\s*)?(\d{1,4}(?:\/\d{1,4})?)\s*(?:[-\u2013\u2014]|â€“|â€”|to)\s*(?:c\.\s*)?\d{1,4}(?:\/\d{1,4})?\s*(BCE|CE)?/i);
  if (!range) return null;
  const year = Number(range[1].split('/')[0]);
  if (!Number.isFinite(year) || year < 1) return null;
  const isBce = (range[2] ?? lifespan.match(/\b(BCE|CE)\b/i)?.[1] ?? 'CE').toUpperCase() === 'BCE';
  return isBce ? -year : year;
}

export function historicalPeriodForLifespan(lifespan: string): HistoricalPeriod | null {
  const year = birthYearFromLifespan(lifespan);
  if (year === null) return null;
  if (year < 250) return 'ancient';
  if (year < 750) return 'late-antiquity';
  if (year < 1450) return 'medieval';
  if (year < 1800) return 'early-modern';
  if (year < 1900) return 'modern';
  return 'contemporary';
}

export function philosopherSearchText(entry: PhilosopherEntry): string {
  return [
    entry.title,
    entry.lifespan,
    entry.summary,
    ...entry.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.subsections ?? []).flatMap((subsection) => [subsection.heading, ...subsection.paragraphs])]),
    ...(entry.timeline ?? []).flatMap((event) => [event.date, event.description]),
    ...(entry.readingGuide ?? []).flatMap((recommendation) => [recommendation.title, recommendation.reason]),
    ...(entry.relationships ?? []).flatMap((relationship) => [relationship.targetTitle, relationship.type, relationship.note]),
    ...entry.sources.map((source) => source.label),
  ].join(' ').toLocaleLowerCase();
}

export function sortPhilosophers(entries: PhilosopherEntry[], sort: PhilosopherSort): PhilosopherEntry[] {
  if (sort === 'curated') return [...entries];

  return entries
    .map((entry, index) => ({ entry, index, birthYear: birthYearFromLifespan(entry.lifespan) }))
    .sort((a, b) => {
      if (sort === 'name-asc') return a.entry.title.localeCompare(b.entry.title, 'en') || a.index - b.index;
      if (sort === 'name-desc') return b.entry.title.localeCompare(a.entry.title, 'en') || a.index - b.index;
      if (a.birthYear === null) return b.birthYear === null ? a.index - b.index : 1;
      if (b.birthYear === null) return -1;
      return (sort === 'oldest' ? a.birthYear - b.birthYear : b.birthYear - a.birthYear) || a.index - b.index;
    })
    .map(({ entry }) => entry);
}

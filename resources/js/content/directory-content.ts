import type { IdeaEntry, WorkEntry } from './library';

export const workPeriods = [
  { value: 'ancient', label: 'Ancient' },
  { value: 'medieval', label: 'Medieval' },
  { value: 'early-modern', label: 'Early Modern' },
  { value: 'modern', label: 'Modern' },
] as const;

export function workYearFromCompositionDate(value: string): number | null {
  const century = value.match(/\b(\d{1,2})(?:st|nd|rd|th)\s+century\b[\s\S]{0,16}\b(BCE|BC|CE|AD)\b/i);
  if (century) {
    const ordinal = Number(century[1]);
    const year = (ordinal - 1) * 100 + 50;
    return /BCE|BC/i.test(century[2]) ? -year : year;
  }

  const range = value.match(/(\d{3,4})\s*(?:[-\u2013\u2014]|â€“|â€”|to)\s*(\d{3,4})\s*(BCE|BC|CE|AD)?/i);
  if (range) {
    const era = range[3] ?? value.match(/\b(BCE|BC|CE|AD)\b/i)?.[1] ?? 'CE';
    return /BCE|BC/i.test(era) ? -Number(range[1]) : Number(range[1]);
  }

  const datedYear = value.match(/\b(\d{3,4})\s*(BCE|BC|CE|AD)\b/i);
  if (datedYear) return /BCE|BC/i.test(datedYear[2]) ? -Number(datedYear[1]) : Number(datedYear[1]);

  const approximateCentury = value.match(/\b(\d{1,2})(?:st|nd|rd|th)\s+century\b/i);
  if (approximateCentury) return (Number(approximateCentury[1]) - 1) * 100 + 50;

  const year = value.match(/\b(1\d{3}|20\d{2})\b/);
  return year ? Number(year[1]) : null;
}

export function workPeriodForDate(value: string): typeof workPeriods[number]['value'] | null {
  const year = workYearFromCompositionDate(value);
  if (year === null) return null;
  if (year < 500) return 'ancient';
  if (year < 1500) return 'medieval';
  if (year < 1800) return 'early-modern';
  return 'modern';
}

export function workSearchText(entry: WorkEntry): string {
  return [
    entry.title,
    entry.author,
    entry.attribution ?? '',
    entry.originalTitle,
    entry.compositionDate,
    entry.translator,
    entry.readingLabel,
    entry.readingHref,
    entry.rightsNote,
    entry.summary,
    ...entry.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.subsections ?? []).flatMap((subsection) => [subsection.heading, ...subsection.paragraphs])]),
    ...entry.sources.map((source) => source.label),
  ].join(' ').toLocaleLowerCase();
}

export function sortWorks(entries: WorkEntry[], sort: string): WorkEntry[] {
  if (sort === 'curated') return [...entries];
  return entries
    .map((entry, index) => ({ entry, index, year: workYearFromCompositionDate(entry.compositionDate) }))
    .sort((a, b) => {
      if (sort === 'title-asc') return a.entry.title.localeCompare(b.entry.title, 'en') || a.index - b.index;
      if (sort === 'author-asc') return a.entry.author.localeCompare(b.entry.author, 'en') || a.index - b.index;
      if (a.year === null) return b.year === null ? a.index - b.index : 1;
      if (b.year === null) return -1;
      return (sort === 'date-newest' ? b.year - a.year : a.year - b.year) || a.index - b.index;
    })
    .map(({ entry }) => entry);
}

export function ideaSearchText(entry: IdeaEntry): string {
  return [
    entry.title,
    entry.summary,
    ...entry.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.subsections ?? []).flatMap((subsection) => [subsection.heading, ...subsection.paragraphs])]),
    ...entry.sources.map((source) => source.label),
  ].join(' ').toLocaleLowerCase();
}

export function sortIdeas(entries: IdeaEntry[], sort: string): IdeaEntry[] {
  if (sort === 'curated') return [...entries];
  return [...entries].sort((a, b) => a.title.localeCompare(b.title, 'en'));
}

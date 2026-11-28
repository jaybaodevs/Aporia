import {
  entrySearchText,
  libraryEntries,
  type EntryKind,
  type LibraryEntry,
} from './library';

export type SearchCategory = EntryKind | 'all';

export const searchCategories: ReadonlyArray<{ value: SearchCategory; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'philosopher', label: 'Philosophers' },
  { value: 'idea', label: 'Ideas' },
  { value: 'work', label: 'Works' },
];

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function alternateTitles(entry: LibraryEntry): string[] {
  return entry.kind === 'work' ? [entry.originalTitle] : [];
}

function relevance(entry: LibraryEntry, query: string): number | null {
  const title = normalizeSearchText(entry.title);
  if (title === query) return 0;
  if (title.startsWith(query)) return 1;
  if (title.includes(query)) return 2;

  const alternatives = alternateTitles(entry).map(normalizeSearchText);
  if (alternatives.some((alternative) => alternative === query || alternative.startsWith(query) || alternative.includes(query))) return 3;

  return normalizeSearchText(entrySearchText(entry)).includes(query) ? 4 : null;
}

export type GlobalSearchResult = {
  entry: LibraryEntry;
  score: number;
};

export function searchLibrary(query: string, category: SearchCategory = 'all'): GlobalSearchResult[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];

  return libraryEntries
    .map((entry, index) => ({ entry, index, score: category === 'all' || entry.kind === category ? relevance(entry, normalizedQuery) : null }))
    .filter((result): result is { entry: LibraryEntry; index: number; score: number } => result.score !== null)
    .sort((left, right) => left.score - right.score || left.index - right.index)
    .map(({ entry, score }) => ({ entry, score }));
}

export function resultMetadata(entry: LibraryEntry): string {
  if (entry.kind === 'philosopher') return entry.lifespan;
  if (entry.kind === 'idea') return entry.summary;
  return entry.author + ' · ' + entry.compositionDate;
}

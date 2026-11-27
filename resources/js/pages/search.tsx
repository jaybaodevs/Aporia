import { useState, type ChangeEvent } from 'react';
import EntryList from '../components/entry-list';
import {
  entrySearchText,
  libraryEntries,
  type EntryKind,
} from '../content/library';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<EntryKind | 'all'>('all');
  const term = query.trim().toLowerCase();
  const results = libraryEntries.filter((entry) => {
    const matchesKind = kind === 'all' || entry.kind === kind;
    return matchesKind && (!term || entrySearchText(entry).includes(term));
  });

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.currentTarget.value);
  }

  function handleKindChange(event: ChangeEvent<HTMLSelectElement>) {
    setKind(event.currentTarget.value as EntryKind | 'all');
  }

  return (
    <div className="search-page page-frame">
      <header className="page-heading">
        <h1>Search the library</h1>
        <p className="eyebrow">Across the library</p>
        <p className="page-heading__intro">
          Find a thinker, idea, or work by name or by a word in its introduction.
        </p>
      </header>

      <form className="catalog-controls" role="search" onSubmit={(event) => event.preventDefault()}>
        <div className="catalog-controls__field">
          <label htmlFor="library-search">Search the library</label>
          <input
            id="library-search"
            type="search"
            value={query}
            onChange={handleQueryChange}
            autoComplete="off"
          />
        </div>
        <div className="catalog-controls__field catalog-controls__field--type">
          <label htmlFor="content-type">Content type</label>
          <select id="content-type" value={kind} onChange={handleKindChange}>
            <option value="all">All entries</option>
            <option value="philosopher">Philosophers</option>
            <option value="idea">Ideas</option>
            <option value="work">Works</option>
          </select>
        </div>
      </form>

      <p className="result-count" role="status" aria-live="polite">
        {results.length} {results.length === 1 ? 'result' : 'results'}
      </p>

      {results.length > 0 ? (
        <EntryList entries={results} />
      ) : (
        <p className="empty-state">
          No entries match your search. Try another name, idea, or work.
        </p>
      )}
    </div>
  );
}

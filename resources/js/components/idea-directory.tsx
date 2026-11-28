import { useEffect, useMemo, useRef } from 'react';
import EntryArtwork from './entry-artwork';
import { DirectoryHeader, DirectoryPagination } from './directory-controls';
import {
  directoryPageSizes,
  useDirectoryState,
  type DirectoryStateConfig,
} from '../hooks/use-directory-state';
import { ideaSearchText, sortIdeas } from '../content/directory-content';
import type { IdeaEntry } from '../content/library';

const ideaSortOptions = [
  { value: 'curated', label: 'Curated order' },
  { value: 'name-asc', label: 'Name: A–Z' },
] as const;

const ideaDirectoryConfig: DirectoryStateConfig = {
  filters: {},
  sorts: ideaSortOptions.map((option) => option.value),
  defaultSort: 'curated',
};

function IdeaCard({ entry }: { entry: IdeaEntry }) {
  return (
    <li className="idea-directory__item">
      <article className="idea-directory__card">
        <EntryArtwork artwork={entry.artwork} />
        <div className="idea-directory__copy">
          <p className="eyebrow idea-directory__kind">Concept</p>
          <h2><a className="idea-directory__profile-link" href={'/ideas/' + entry.slug + '/'}>{entry.title}</a></h2>
          <p className="idea-directory__summary">{entry.summary}</p>
          <div className="idea-directory__rule" aria-hidden="true" />
          <a className="idea-directory__explore" href={'/ideas/' + entry.slug + '/'}>
            Explore concept <span aria-hidden="true">↗</span>
          </a>
        </div>
      </article>
    </li>
  );
}

export default function IdeaDirectory({ entries }: { entries: IdeaEntry[] }) {
  const { state, update } = useDirectoryState(ideaDirectoryConfig);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const matches = useMemo(() => {
    const term = state.query.trim().toLocaleLowerCase();
    return sortIdeas(entries.filter((entry) => !term || ideaSearchText(entry).includes(term)), state.sort);
  }, [entries, state.query, state.sort]);

  const pageCount = Math.max(1, Math.ceil(matches.length / state.pageSize));
  useEffect(() => {
    if (state.page <= pageCount) return;
    update({ ...state, page: pageCount }, 'replaceState');
  }, [pageCount, state, update]);
  const page = Math.min(state.page, pageCount);
  const firstIndex = matches.length === 0 ? 0 : (page - 1) * state.pageSize;
  const pageEntries = matches.slice(firstIndex, firstIndex + state.pageSize);
  const first = firstIndex + 1;
  const end = firstIndex + pageEntries.length;
  const hasCriteria = Boolean(state.query.trim()) || state.sort !== 'curated' || state.pageSize !== 12;

  function clearFilters() {
    update({ query: '', filters: {}, sort: 'curated', pageSize: 12, page: 1 });
  }

  return (
    <div className="collection-page page-frame collection-page--directory collection-page--ideas">
      <DirectoryHeader breadcrumb="The library / Ideas" title="The Ideas." introduction="Concepts, questions, and the nature of thought." />
      <section className="idea-directory" aria-label="Philosophical ideas">
        <div className="directory-toolbar idea-directory__toolbar" ref={toolbarRef}>
          <label className="directory-search">
            <span>Search ideas</span>
            <input type="search" placeholder="Search concepts and questions…" value={state.query}
              onChange={(event) => update({ ...state, query: event.currentTarget.value, page: 1 }, 'replaceState')} />
          </label>
          <label><span>Sort ideas</span>
            <select value={state.sort} onChange={(event) => update({ ...state, sort: event.currentTarget.value, page: 1 })}>
              {ideaSortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label><span>Ideas per page</span>
            <select value={state.pageSize} onChange={(event) => update({ ...state, pageSize: Number(event.currentTarget.value), page: 1 })}>
              {directoryPageSizes.map((size) => <option key={size} value={size}>{size} per page</option>)}
            </select>
          </label>
          {hasCriteria && <button className="directory-clear" type="button" onClick={clearFilters}>Clear filters</button>}
        </div>

        <p className="directory-count" role="status" aria-live="polite">
          {matches.length === 0 ? 'Showing 0 of 0 ideas' : 'Showing ' + first + '–' + end + ' of ' + matches.length + ' ideas'}
        </p>

        {pageEntries.length > 0 ? (
          <ul className="idea-directory__grid">
            {pageEntries.map((entry) => <IdeaCard key={entry.slug} entry={entry} />)}
          </ul>
        ) : (
          <div className="directory-empty" role="status">
            <h2>No ideas found.</h2>
            <p>Try another search or clear the current search.</p>
            {hasCriteria && <button className="text-link" type="button" onClick={clearFilters}>Clear filters</button>}
          </div>
        )}

        <DirectoryPagination
          page={page}
          pageCount={pageCount}
          first={first}
          end={end}
          total={matches.length}
          noun="ideas"
          toolbarRef={toolbarRef}
          onPageChange={(nextPage) => update({ ...state, page: nextPage })}
        />
      </section>
    </div>
  );
}

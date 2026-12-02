import { useEffect, useMemo, useRef, useState } from 'react';
import EntryArtwork from './entry-artwork';
import { DirectoryHeader, DirectoryPagination, DirectorySelect } from './directory-controls';
import {
  directoryPageSizes,
  useDirectoryState,
  type DirectoryStateConfig,
} from '../hooks/use-directory-state';
import { sortWorks, workPeriodForDate, workPeriods, workSearchText, workYearFromCompositionDate } from '../content/directory-content';
import type { WorkEntry } from '../content/library';

const workDirectorySorts = [
  { value: 'curated', label: 'Curated order' },
  { value: 'title-asc', label: 'Title: A–Z' },
  { value: 'author-asc', label: 'Author: A–Z' },
  { value: 'date-oldest', label: 'Publication: Oldest first' },
  { value: 'date-newest', label: 'Publication: Newest first' },
] as const;

const workDirectoryConfig: DirectoryStateConfig = {
  filters: {
    author: ['all'],
    period: ['all', ...workPeriods.map((period) => period.value)],
  },
  sorts: workDirectorySorts.map((option) => option.value),
  defaultSort: 'curated',
};

type WorkView = 'grid' | 'list';
const workViewKey = 'aporia-library-view';

export function WorkCard({ entry, view, relationshipNote, variant = 'directory' }: {
  entry: WorkEntry;
  view: WorkView;
  relationshipNote?: string;
  variant?: 'directory' | 'related';
}) {
  const year = workYearFromCompositionDate(entry.compositionDate);
  const href = '/library/works/' + entry.slug + '/';

  if (variant === 'related') {
    return (
      <li className="work-directory__item work-directory__item--related" data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key={'work:' + entry.slug}>
        <article className="related-content-card work-directory__card work-directory__card--related" data-card-variant="related">
          <a className="work-directory__primary" href={href} aria-label={'Explore work: ' + entry.title}>
            <EntryArtwork artwork={entry.artwork} />
            <div className="work-directory__copy work-directory__copy--related">
              <p className="eyebrow work-directory__kind">A philosophical work</p>
              <h3>{entry.title}</h3>
              <p className="work-directory__author">{entry.author}</p>
              <p className="work-directory__metadata">
                <span>{entry.compositionDate}</span>
                <span>{entry.translator} translation</span>
                <span>{entry.originalTitle}</span>
                {entry.attribution && <span>{entry.attribution}</span>}
              </p>
              {relationshipNote && <p className="related-content-card__relationship">{relationshipNote}</p>}
              {year === null && <p className="work-directory__date-note">Date uncertain</p>}
              <span className="work-directory__explore">
                Explore work <span aria-hidden="true">↗</span>
              </span>
            </div>
          </a>
        </article>
      </li>
    );
  }

  return (
    <li className="work-directory__item" data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key={'work:' + entry.slug}>
      <article className={view === 'grid' ? 'work-directory__card' : 'work-directory__row'}>
        <a className="work-directory__primary" href={href} aria-label={entry.title}>
        <EntryArtwork artwork={entry.artwork} />
        <div className="work-directory__copy">
          {view === 'grid' && <p className="eyebrow work-directory__kind">A philosophical work</p>}
          <h2>{entry.title}</h2>
          <p className="work-directory__author">{entry.author}</p>
          <p className="work-directory__metadata">
            <span>{entry.compositionDate}</span>
            <span>{entry.translator} translation</span>
            <span>{entry.originalTitle}</span>
            {entry.attribution && <span>{entry.attribution}</span>}
          </p>
          {relationshipNote && <p className="work-directory__relationship-note">{relationshipNote}</p>}
          {year === null && <p className="work-directory__date-note">Date uncertain</p>}
          <span className="work-directory__explore">
            Explore work <span aria-hidden="true">↗</span>
          </span>
        </div>
        </a>
      </article>
    </li>
  );
}

export default function WorkDirectory({ entries }: { entries: WorkEntry[] }) {
  const authors = useMemo(() => [...new Set(entries.map((entry) => entry.author))].sort((a, b) => a.localeCompare(b, 'en')), [entries]);
  const config = useMemo<DirectoryStateConfig>(() => ({
    ...workDirectoryConfig,
    filters: { ...workDirectoryConfig.filters, author: ['all', ...authors] },
  }), [authors]);
  const { state, update } = useDirectoryState(config);
  const [view, setView] = useState<WorkView>('grid');
  const toolbarRef = useRef<HTMLDivElement>(null);
  const matches = useMemo(() => {
    const term = state.query.trim().toLocaleLowerCase();
    return sortWorks(entries.filter((entry) => {
      const period = workPeriodForDate(entry.compositionDate);
      return (!term || workSearchText(entry).includes(term))
        && (state.filters.author === 'all' || entry.author === state.filters.author)
        && (state.filters.period === 'all' || period === state.filters.period);
    }), state.sort);
  }, [entries, state.filters.author, state.filters.period, state.query, state.sort]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(workViewKey);
      if (saved === 'grid' || saved === 'list') setView(saved);
    } catch {
      // Storage may be disabled; the default grid remains available.
    }
  }, []);

  useEffect(() => {
    const pageCount = Math.max(1, Math.ceil(matches.length / state.pageSize));
    if (state.page <= pageCount) return;
    update({ ...state, page: pageCount }, 'replaceState');
  }, [matches.length, state, update]);

  const pageCount = Math.max(1, Math.ceil(matches.length / state.pageSize));
  const page = Math.min(state.page, pageCount);
  const firstIndex = matches.length === 0 ? 0 : (page - 1) * state.pageSize;
  const pageEntries = matches.slice(firstIndex, firstIndex + state.pageSize);
  const first = firstIndex + 1;
  const end = firstIndex + pageEntries.length;
  const hasCriteria = Boolean(state.query.trim())
    || state.filters.author !== 'all'
    || state.filters.period !== 'all'
    || state.sort !== 'curated'
    || state.pageSize !== 12;

  function setViewMode(next: WorkView) {
    setView(next);
    try {
      window.localStorage.setItem(workViewKey, next);
    } catch {
      // View mode remains usable for the current visit.
    }
  }

  function clearFilters() {
    update({ query: '', filters: { author: 'all', period: 'all' }, sort: 'curated', pageSize: 12, page: 1 });
  }

  return (
    <div className="collection-page page-frame collection-page--directory collection-page--works">
      <DirectoryHeader breadcrumb="The library / Reading room" title="The Library." introduction="The written legacy of philosophical thought." />
      <section className="work-directory" aria-label="Philosophical works">
        <div className="directory-toolbar work-directory__toolbar" ref={toolbarRef}>
          <label className="directory-search">
            <span>Search works</span>
            <input type="search" placeholder="Search title, author, translator…" value={state.query}
              onChange={(event) => update({ ...state, query: event.currentTarget.value, page: 1 }, 'replaceState')} />
          </label>
          <DirectorySelect
            label="Filter by author"
            menuHeading="Browse by author"
            value={state.filters.author}
            options={[{ value: 'all', label: 'All authors' }, ...authors.map((author) => ({ value: author, label: author }))]}
            onChange={(author) => update({ ...state, filters: { ...state.filters, author }, page: 1 })}
          />
          <DirectorySelect
            label="Filter by period"
            menuHeading="Explore by period"
            value={state.filters.period}
            options={[{ value: 'all', label: 'All periods' }, ...workPeriods]}
            onChange={(period) => update({ ...state, filters: { ...state.filters, period }, page: 1 })}
          />
          <DirectorySelect
            label="Sort works"
            menuHeading="Sort collection"
            value={state.sort}
            options={workDirectorySorts}
            onChange={(sort) => update({ ...state, sort: sort as typeof state.sort, page: 1 })}
          />
          <DirectorySelect
            label="Works per page"
            value={String(state.pageSize)}
            options={directoryPageSizes.map((size) => ({ value: String(size), label: `${size} per page` }))}
            onChange={(pageSize) => update({ ...state, pageSize: Number(pageSize), page: 1 })}
          />
          <div className="work-directory__view-switch" role="group" aria-label="Work display mode">
            <button type="button" aria-pressed={view === 'grid'} onClick={() => setViewMode('grid')}>Bookshelf</button>
            <button type="button" aria-pressed={view === 'list'} onClick={() => setViewMode('list')}>Bibliographic list</button>
          </div>
          {hasCriteria && <button className="directory-clear" type="button" onClick={clearFilters}>Clear filters</button>}
        </div>

        <p className="directory-count" role="status" aria-live="polite">
          {matches.length === 0 ? 'Showing 0 of 0 works' : 'Showing ' + first + '–' + end + ' of ' + matches.length + ' works'}
        </p>

        {pageEntries.length > 0 ? (
          <ul className={view === 'grid' ? 'work-directory__grid' : 'work-directory__list'} data-scroll-reveal-group>
            {pageEntries.map((entry) => <WorkCard key={entry.slug} entry={entry} view={view} />)}
          </ul>
        ) : (
          <div className="directory-empty" role="status">
            <h2>No works found.</h2>
            <p>Try another search or clear the selected filters.</p>
            {hasCriteria && <button className="text-link" type="button" onClick={clearFilters}>Clear filters</button>}
          </div>
        )}

        <DirectoryPagination
          page={page}
          pageCount={pageCount}
          first={first}
          end={end}
          total={matches.length}
          noun="works"
          toolbarRef={toolbarRef}
          onPageChange={(nextPage) => update({ ...state, page: nextPage })}
        />
      </section>
    </div>
  );
}

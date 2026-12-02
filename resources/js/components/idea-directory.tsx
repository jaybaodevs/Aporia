import { useEffect, useMemo, useRef } from 'react';
import EntryArtwork from './entry-artwork';
import { DirectoryHeader, DirectoryPagination, DirectorySelect } from './directory-controls';
import {
  directoryPageSizes,
  useDirectoryState,
  type DirectoryStateConfig,
} from '../hooks/use-directory-state';
import { ideaCategoryOptions, ideaSearchText, sortIdeas } from '../content/directory-content';
import type { IdeaEntry } from '../content/library';

const ideaSortOptions = [
  { value: 'curated', label: 'Curated order' },
  { value: 'name-asc', label: 'Name: A–Z' },
] as const;

const ideaSortValues = ideaSortOptions.map((option) => option.value);

export function IdeaCard({
  entry,
  relationshipNote,
  relationshipLabel = 'Connection to this work',
  variant = 'related',
}: {
  entry: IdeaEntry;
  relationshipNote?: string;
  relationshipLabel?: string;
  variant?: 'directory' | 'related';
}) {
  const href = '/ideas/' + entry.slug + '/';

  if (variant === 'directory') {
    return (
      <li className="idea-directory__item idea-directory__item--showcase" data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key={'idea:' + entry.slug}>
        <article className="idea-directory__card idea-directory__card--showcase">
          <div className="idea-directory__showcase-main">
            <EntryArtwork artwork={entry.artwork} />
            <div className="idea-directory__copy idea-directory__showcase-copy">
              <p className="eyebrow idea-directory__kind">{entry.category?.trim() || 'Concept'}</p>
              <h2><a className="idea-directory__profile-link" href={href}>{entry.title}</a></h2>
              {entry.centralQuestion?.trim() && (
                <p className="idea-directory__central-question">{entry.centralQuestion}</p>
              )}
              <p className="idea-directory__summary">{entry.summary}</p>
            </div>
          </div>
          <footer className="idea-directory__footer">
            <div className="idea-directory__rule" aria-hidden="true" />
            <a className="idea-directory__explore" href={href}>
              Explore concept <span aria-hidden="true">↗</span>
            </a>
          </footer>
        </article>
      </li>
    );
  }

  return (
    <li className="idea-directory__item idea-directory__item--related" data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key={'idea:' + entry.slug}>
      <article className="related-content-card idea-directory__card idea-directory__card--related" data-card-variant="related">
        <EntryArtwork artwork={entry.artwork} />
        <div className="idea-directory__copy idea-directory__copy--related">
          <p className="eyebrow idea-directory__kind">{entry.category?.trim() || 'Concept'}</p>
          <h3><a className="idea-directory__profile-link" href={href}>{entry.title}</a></h3>
          {entry.centralQuestion?.trim() && (
            <p className="idea-directory__central-question">{entry.centralQuestion}</p>
          )}
          <p className="idea-directory__summary">{entry.summary}</p>
          {relationshipNote && (
            <div className="idea-directory__connection">
              <p className="eyebrow">{relationshipLabel}</p>
              <p className="related-content-card__relationship">{relationshipNote}</p>
            </div>
          )}
        </div>
        <footer className="idea-directory__footer idea-directory__footer--related">
          <div className="idea-directory__rule" aria-hidden="true" />
          <a className="idea-directory__explore" href={href}>
            Explore concept <span aria-hidden="true">↗</span>
          </a>
        </footer>
      </article>
    </li>
  );
}

export default function IdeaDirectory({ entries }: { entries: IdeaEntry[] }) {
  const categories = useMemo(() => ideaCategoryOptions(entries), [entries]);
  const categoryOptions = useMemo(() => [
    { value: 'all', label: `All categories (${entries.length})` },
    ...categories.map(({ value, count }) => ({ value, label: `${value} (${count})` })),
  ], [categories, entries.length]);
  const config = useMemo<DirectoryStateConfig>(() => ({
    filters: { category: categories.map(({ value }) => value) },
    sorts: ideaSortValues,
    defaultSort: 'curated',
  }), [categories]);
  const { state, update } = useDirectoryState(config);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const activeCategory = state.filters.category ?? 'all';
  const matches = useMemo(() => {
    const term = state.query.trim().toLocaleLowerCase();
    return sortIdeas(entries.filter((entry) =>
      (activeCategory === 'all' || entry.category?.trim() === activeCategory)
      && (!term || ideaSearchText(entry).includes(term))), state.sort);
  }, [activeCategory, entries, state.query, state.sort]);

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
  const hasCriteria = Boolean(state.query.trim()) || activeCategory !== 'all' || state.sort !== 'curated' || state.pageSize !== 12;

  function clearFilters() {
    update({ query: '', filters: { category: 'all' }, sort: 'curated', pageSize: 12, page: 1 });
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
          <DirectorySelect
            label="Category"
            menuHeading="Philosophical discipline"
            value={activeCategory}
            options={categoryOptions}
            onChange={(category) => update({ ...state, filters: { ...state.filters, category }, page: 1 })}
          />
          <DirectorySelect
            label="Sort ideas"
            menuHeading="Sort collection"
            value={state.sort}
            options={ideaSortOptions}
            onChange={(sort) => update({ ...state, sort: sort as typeof state.sort, page: 1 })}
          />
          <DirectorySelect
            label="Ideas per page"
            value={String(state.pageSize)}
            options={directoryPageSizes.map((size) => ({ value: String(size), label: `${size} per page` }))}
            onChange={(pageSize) => update({ ...state, pageSize: Number(pageSize), page: 1 })}
          />
          {hasCriteria && <button className="directory-clear" type="button" onClick={clearFilters}>Clear filters</button>}
        </div>

        <p className="directory-count" role="status" aria-live="polite">
          {matches.length === 0 ? 'Showing 0 of 0 ideas' : 'Showing ' + first + '–' + end + ' of ' + matches.length + ' ideas'}
        </p>

        {pageEntries.length > 0 ? (
          <ul className="idea-directory__grid" data-scroll-reveal-group>
            {pageEntries.map((entry) => <IdeaCard key={entry.slug} entry={entry} variant="directory" />)}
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

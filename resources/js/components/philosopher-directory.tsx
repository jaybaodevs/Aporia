import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { PhilosopherEntry } from '../content/library';
import { DirectoryHeader, DirectoryPagination, DirectorySelect } from './directory-controls';
import {
  directoryPageSizes,
  useDirectoryState,
  type DirectoryStateConfig,
} from '../hooks/use-directory-state';
import {
  historicalPeriodForLifespan,
  historicalPeriods,
  philosopherSearchText,
  sortPhilosophers,
  type HistoricalPeriod,
  type PhilosopherSort,
} from '../content/philosopher-directory';

const sortOptions: Array<{ value: PhilosopherSort; label: string }> = [
  { value: 'curated', label: 'Curated order' },
  { value: 'name-asc', label: 'Name: A–Z' },
  { value: 'name-desc', label: 'Name: Z–A' },
  { value: 'oldest', label: 'Chronological: Oldest first' },
  { value: 'newest', label: 'Chronological: Newest first' },
];

const philosopherDirectoryConfig: DirectoryStateConfig = {
  filters: { period: ['all', ...historicalPeriods.map((item) => item.value)] },
  sorts: sortOptions.map((item) => item.value),
  defaultSort: 'curated',
};

function periodLabel(entry: PhilosopherEntry) {
  const period = historicalPeriodForLifespan(entry.lifespan);
  return historicalPeriods.find((item) => item.value === period)?.label ?? 'Dates uncertain';
}

export function PhilosopherPortrait({ entry }: { entry: PhilosopherEntry }) {
  const [failed, setFailed] = useState(false);
  const artwork = entry.artwork;
  const sourceHref = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(artwork.sourceTitle.replaceAll(' ', '_'));

  return (
    <figure className="entry-artwork entry-artwork--portrait philosopher-card__artwork">
      <div className="philosopher-card__portrait-frame">
        {failed ? (
          <div className="philosopher-card__portrait-placeholder" role="img" aria-label={`Portrait unavailable for ${entry.title}. ${artwork.alt}`}>
            <span>{entry.title}</span>
          </div>
        ) : (
          <img
            src={artwork.src}
            alt={artwork.alt}
            width="640"
            height="800"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <figcaption className="entry-artwork__credit" aria-label={`${entry.title} artwork attribution`}>
        <span>{artwork.creator}</span>
        <span aria-hidden="true">·</span>
        <a href={sourceHref} target="_blank" rel="noopener noreferrer">Source</a>
        <span aria-hidden="true">·</span>
        <a className="entry-artwork__license" href={artwork.licenseHref} target="_blank" rel="noopener noreferrer">
          {artwork.license}
        </a>
      </figcaption>
    </figure>
  );
}

export function PhilosopherCard({ entry, index = 0, entering = false, relationshipNote, variant = 'directory' }: {
  entry: PhilosopherEntry;
  index?: number;
  entering?: boolean;
  relationshipNote?: string;
  variant?: 'directory' | 'related' | 'author';
}) {
  if (variant !== 'directory') {
    return (
      <li className={`philosopher-directory__item philosopher-directory__item--${variant}`}>
        <article className={`related-content-card philosopher-directory__card philosopher-directory__card--${variant}`} data-card-variant={variant}>
          <PhilosopherPortrait entry={entry} />
          <div className={`philosopher-directory__copy philosopher-directory__copy--${variant}`}>
            <p className="eyebrow philosopher-directory__period">{periodLabel(entry)}</p>
            <h3><a href={`/philosophers/${entry.slug}/`}>{entry.title}</a></h3>
            <p className="philosopher-directory__lifespan">{entry.lifespan}</p>
            <p className="philosopher-directory__summary">{entry.summary}</p>
            {relationshipNote && <p className="related-content-card__relationship">{relationshipNote}</p>}
            <a className="related-content-card__action" href={`/philosophers/${entry.slug}/`}>
              Explore profile <span aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      </li>
    );
  }

  return (
    <li className="philosopher-directory__item">
      <article className={`philosopher-directory__card${entering ? ' philosopher-directory__card--entering' : ''}`} style={{ '--directory-index': index } as CSSProperties}>
        <a className="philosopher-directory__profile-link" href={`/philosophers/${entry.slug}/`} aria-label={`Explore profile: ${entry.title}`}>
          <span className="visually-hidden">Explore profile: {entry.title}</span>
        </a>
        <PhilosopherPortrait entry={entry} />
        <div className="philosopher-directory__copy">
          <p className="eyebrow philosopher-directory__period">{periodLabel(entry)}</p>
          <h2>{entry.title}</h2>
          <p className="philosopher-directory__lifespan">{entry.lifespan}</p>
          <p className="philosopher-directory__summary">{entry.summary}</p>
          {relationshipNote && <p className="philosopher-directory__relationship-note">{relationshipNote}</p>}
          <p className="philosopher-directory__explore" aria-hidden="true">
            Explore profile <span>↗</span>
          </p>
        </div>
      </article>
    </li>
  );
}

const periodOptions: Array<{ value: HistoricalPeriod | 'all'; label: string }> = [
  { value: 'all', label: 'All periods' },
  ...historicalPeriods,
];

export default function PhilosopherDirectory({ entries }: { entries: PhilosopherEntry[] }) {
  const { state, update } = useDirectoryState(philosopherDirectoryConfig);
  const [entering, setEntering] = useState(true);
  const toolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const entranceTimeout = window.setTimeout(() => setEntering(false), 900);
    return () => window.clearTimeout(entranceTimeout);
  }, []);

  const matchingEntries = useMemo(() => {
    const term = state.query.trim().toLocaleLowerCase();
    const filtered = entries.filter((entry) => {
      const matchesText = !term || philosopherSearchText(entry).includes(term);
      const selectedPeriod = state.filters.period as HistoricalPeriod | 'all';
      const matchesPeriod = selectedPeriod === 'all' || historicalPeriodForLifespan(entry.lifespan) === selectedPeriod;
      return matchesText && matchesPeriod;
    });
    return sortPhilosophers(filtered, state.sort as PhilosopherSort);
  }, [entries, state.filters.period, state.query, state.sort]);

  const pageCount = Math.max(1, Math.ceil(matchingEntries.length / state.pageSize));
  const currentPage = Math.min(state.page, pageCount);
  const first = matchingEntries.length === 0 ? 0 : (currentPage - 1) * state.pageSize;
  const pageEntries = matchingEntries.slice(first, first + state.pageSize);
  const rangeEnd = first + pageEntries.length;
  const hasCriteria = Boolean(state.query.trim()) || state.filters.period !== 'all' || state.sort !== 'curated' || state.pageSize !== 12;

  useEffect(() => {
    if (state.page === currentPage) return;
    const next = { ...state, page: currentPage };
    update(next, 'replaceState');
  }, [currentPage, state, update]);

  function goToPage(page: number) {
    update({ ...state, page });
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    toolbarRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  function clearFilters() {
    update({ query: '', filters: { period: 'all' }, sort: 'curated', pageSize: 12, page: 1 });
  }

  return (
    <div className="collection-page page-frame collection-page--philosophers">
      <DirectoryHeader breadcrumb="The library / Philosophers" title="The Philosophers." introduction="Explore the minds that shaped the way we think." className="philosopher-directory__heading" />

      <section className="philosopher-directory" aria-label="Philosopher directory">
        <div className="philosopher-directory__toolbar" ref={toolbarRef}>
          <label className="philosopher-directory__search">
            <span>Search philosophers</span>
            <input
              type="search"
              placeholder="Search philosophers..."
              value={state.query}
              onChange={(event) => update({ ...state, query: event.currentTarget.value, page: 1 }, 'replaceState')}
            />
          </label>
          <DirectorySelect
            label="Historical period"
            value={state.filters.period}
            options={periodOptions}
            onChange={(period) => update({ ...state, filters: { ...state.filters, period: period as HistoricalPeriod | 'all' }, page: 1 })}
          />
          <DirectorySelect
            label="Sort philosophers"
            value={state.sort}
            options={sortOptions}
            onChange={(sort) => update({ ...state, sort: sort as PhilosopherSort, page: 1 })}
          />
          <DirectorySelect
            label="Philosophers per page"
            value={String(state.pageSize)}
            options={directoryPageSizes.map((size) => ({ value: String(size), label: `${size} per page` }))}
            onChange={(pageSize) => update({ ...state, pageSize: Number(pageSize), page: 1 })}
          />
          {hasCriteria && pageEntries.length > 0 && <button className="philosopher-directory__clear" type="button" onClick={clearFilters}>Clear filters</button>}
        </div>

        <p className="philosopher-directory__count" role="status" aria-live="polite">
          {matchingEntries.length === 0
            ? 'Showing 0 of 0 philosophers'
            : `Showing ${first + 1}–${rangeEnd} of ${matchingEntries.length} philosophers`}
        </p>

        {pageEntries.length > 0 ? (
          <ul className={`philosopher-directory__grid${entering ? ' philosopher-directory__grid--entering' : ''}`}>
            {pageEntries.map((entry, index) => <PhilosopherCard key={entry.slug} entry={entry} index={index} entering={entering} />)}
          </ul>
        ) : (
          <div className="philosopher-directory__empty" role="status">
            <h2>No philosophers found.</h2>
            <p>Try adjusting your search or clearing the selected filters.</p>
            {hasCriteria && <button className="text-link" type="button" onClick={clearFilters}>Clear filters</button>}
          </div>
        )}

        <DirectoryPagination
          page={currentPage}
          pageCount={pageCount}
          first={first + 1}
          end={rangeEnd}
          total={matchingEntries.length}
          noun="philosophers"
          toolbarRef={toolbarRef}
          onPageChange={goToPage}
        />


      </section>
    </div>
  );
}

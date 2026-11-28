import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { PhilosopherEntry } from '../content/library';
import { DirectoryHeader, DirectoryPagination } from './directory-controls';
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

function PortraitPlaceholder({ entry }: { entry: PhilosopherEntry }) {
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

function PhilosopherCard({ entry, index, entering }: { entry: PhilosopherEntry; index: number; entering: boolean }) {
  return (
    <li className="philosopher-directory__item">
      <article className={`philosopher-directory__card${entering ? ' philosopher-directory__card--entering' : ''}`} style={{ '--directory-index': index } as CSSProperties}>
        <a className="philosopher-directory__profile-link" href={`/philosophers/${entry.slug}/`} aria-label={`Explore profile: ${entry.title}`}>
          <span className="visually-hidden">Explore profile: {entry.title}</span>
        </a>
        <PortraitPlaceholder entry={entry} />
        <div className="philosopher-directory__copy">
          <p className="eyebrow philosopher-directory__period">{periodLabel(entry)}</p>
          <h2>{entry.title}</h2>
          <p className="philosopher-directory__lifespan">{entry.lifespan}</p>
          <p className="philosopher-directory__summary">{entry.summary}</p>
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

function HistoricalPeriodDropdown({
  value,
  onChange,
}: {
  value: HistoricalPeriod | 'all';
  onChange: (value: HistoricalPeriod | 'all') => void;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => periodOptions.findIndex((option) => option.value === value));
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selected = periodOptions.find((option) => option.value === value) ?? periodOptions[0];

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.focus();
  }, [activeIndex, open]);

  function choose(index: number) {
    const option = periodOptions[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function openMenu() {
    setActiveIndex(Math.max(0, periodOptions.findIndex((option) => option.value === value)));
    setOpen(true);
  }

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const nextIndex = (activeIndex + direction + periodOptions.length) % periodOptions.length;
      setActiveIndex(nextIndex);
      optionRefs.current[nextIndex]?.focus();
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  function handleOptionKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown') nextIndex = (index + 1) % periodOptions.length;
    if (event.key === 'ArrowUp') nextIndex = (index - 1 + periodOptions.length) % periodOptions.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = periodOptions.length - 1;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      optionRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div className="philosopher-directory__period-field">
      <span className="philosopher-directory__field-label" id="philosopher-period-label">Historical period</span>
      <div className="philosopher-period-dropdown" ref={rootRef}>
        <button
          className="philosopher-period-dropdown__trigger"
          type="button"
          aria-label="Historical period"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls="philosopher-period-menu"
          onClick={() => open ? setOpen(false) : openMenu()}
          onKeyDown={handleTriggerKeyDown}
          ref={triggerRef}
        >
          <span>{selected.label}</span>
          <span className="philosopher-period-dropdown__chevron" aria-hidden="true" />
        </button>
        {open && (
          <div className="philosopher-period-dropdown__menu" id="philosopher-period-menu" role="menu" aria-labelledby="philosopher-period-label">
            {periodOptions.map((option, index) => (
              <button
                className="philosopher-period-dropdown__option"
                type="button"
                role="menuitemradio"
                aria-checked={option.value === value}
                key={option.value}
                onClick={() => choose(index)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                ref={(element) => { optionRefs.current[index] = element; }}
                tabIndex={index === activeIndex ? 0 : -1}
              >
                <span>{option.label}</span>
                {option.value === value && <span aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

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
          <HistoricalPeriodDropdown
              value={state.filters.period as HistoricalPeriod | 'all'}
              onChange={(period) => update({ ...state, filters: { ...state.filters, period }, page: 1 })}
          />
          <label>
            <span>Sort philosophers</span>
            <select
              value={state.sort}
              onChange={(event) => update({ ...state, sort: event.currentTarget.value as PhilosopherSort, page: 1 })}
            >
              {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <label>
            <span>Philosophers per page</span>
            <select
              value={state.pageSize}
              onChange={(event) => update({ ...state, pageSize: Number(event.currentTarget.value), page: 1 })}
            >
              {directoryPageSizes.map((size) => <option key={size} value={size}>{size} per page</option>)}
            </select>
          </label>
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

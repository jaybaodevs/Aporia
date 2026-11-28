import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  libraryEntries,
  entryHref,
  entryKindLabel,
  type EntryKind,
  type LibraryEntry,
} from '../content/library';
import {
  normalizeSearchText,
  resultMetadata,
  searchCategories,
  searchLibrary,
  type SearchCategory,
} from '../content/global-search';

const RECENT_SEARCHES_KEY = 'aporia-recent-searches';
const INITIAL_GROUP_LIMIT = 4;
const GROUP_INCREMENT = 6;
const GLOBAL_SEARCH_EVENT = 'aporia:open-global-search';

const groups: ReadonlyArray<{ kind: EntryKind; label: string }> = [
  { kind: 'philosopher', label: 'Philosophers' },
  { kind: 'idea', label: 'Ideas' },
  { kind: 'work', label: 'Works' },
];

export function requestGlobalSearchOpen(opener?: HTMLElement | null): void {
  if (typeof window === 'undefined') return;
  const activeElement = document.activeElement;
  const resolvedOpener = opener ?? (activeElement instanceof HTMLElement && activeElement !== document.body ? activeElement : null);
  window.dispatchEvent(new CustomEvent(GLOBAL_SEARCH_EVENT, { detail: { opener: resolvedOpener } }));
}

export function GlobalSearchTrigger() {
  const [shortcutLabel, setShortcutLabel] = useState('Ctrl+K');

  useEffect(() => {
    setShortcutLabel(/Mac|iPhone|iPad/.test(window.navigator.platform) ? 'Command+K' : 'Ctrl+K');
  }, []);

  return (
    <button
      className="global-search-trigger"
      type="button"
      aria-label={'Open search (' + shortcutLabel + ')'}
      aria-keyshortcuts="Control+K Meta+K"
      onClick={(event) => requestGlobalSearchOpen(event.currentTarget)}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
        <circle cx="10.8" cy="10.8" r="6.7" />
        <path d="m16 16 5 5" />
      </svg>
      <span className="global-search-trigger__label">Search</span>
      <kbd aria-hidden="true">{shortcutLabel}</kbd>
    </button>
  );
}

function ResultArtwork({ entry }: { entry: LibraryEntry }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className={'global-search-result__artwork global-search-result__artwork--' + entry.kind} aria-hidden="true">
      {failed ? <ResultIcon kind={entry.kind} /> : (
        <img
          src={entry.artwork.src}
          alt=""
          width="48"
          height="48"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

function categoryFromValue(value: string | null): SearchCategory {
  if (value === 'philosopher' || value === 'idea' || value === 'work') return value;
  return 'all';
}

function discoveryEntries(): LibraryEntry[] {
  return groups
    .map(({ kind }) => libraryEntries.find((entry) => entry.kind === kind))
    .filter((entry): entry is LibraryEntry => entry !== undefined);
}

function ResultIcon({ kind }: { kind: EntryKind }) {
  const symbol = kind === 'philosopher' ? 'Φ' : kind === 'idea' ? '◇' : '▤';
  return <span className={'global-search-result__icon global-search-result__icon--' + kind} aria-hidden="true">{symbol}</span>;
}

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [visibleCounts, setVisibleCounts] = useState<Record<EntryKind, number>>({
    philosopher: INITIAL_GROUP_LIMIT,
    idea: INITIAL_GROUP_LIMIT,
    work: INITIAL_GROUP_LIMIT,
  });
  const [activeIndex, setActiveIndex] = useState(-1);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const resultLinksRef = useRef<Array<HTMLAnchorElement | null>>([]);
  const closeTimerRef = useRef<number | null>(null);
  const skipFocusRestoreRef = useRef(false);

  const normalizedQuery = normalizeSearchText(query);
  const results = useMemo(() => searchLibrary(query, category), [query, category]);
  const groupedResults = useMemo(() => groups.map(({ kind, label }) => ({
    kind,
    label,
    entries: results.filter(({ entry }) => entry.kind === kind),
  })), [results]);
  const visibleResults = useMemo(() => groupedResults.flatMap(({ kind, entries }) =>
    entries.slice(0, visibleCounts[kind]).map(({ entry }) => entry),
  ), [groupedResults, visibleCounts]);
  const suggestions = useMemo(discoveryEntries, []);
  const categoryCounts = useMemo(() => Object.fromEntries(searchCategories.map(({ value }) => [
    value,
    normalizedQuery
      ? searchLibrary(query, value).length
      : value === 'all'
        ? libraryEntries.length
        : libraryEntries.filter((entry) => entry.kind === value).length,
  ])) as Record<SearchCategory, number>, [normalizedQuery, query]);

  const openSearch = useCallback((preferredOpener?: HTMLElement | null) => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
    const activeElement = document.activeElement;
    openerRef.current = preferredOpener ?? (activeElement instanceof HTMLElement && activeElement !== document.body
      ? activeElement
      : document.querySelector<HTMLElement>('.global-search-trigger'));
    setIsClosing(false);
    setIsOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    if (!isOpen || isClosing) return;
    setIsClosing(true);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
      closeTimerRef.current = null;
    }, reducedMotion ? 0 : 220);
  }, [isClosing, isOpen]);

  const rememberSearch = useCallback((rawQuery: string) => {
    const value = rawQuery.trim().replace(/\s+/g, ' ');
    if (!value) return;
    setRecentSearches((previous) => {
      const next = [value, ...previous.filter((item) => normalizeSearchText(item) !== normalizeSearchText(value))].slice(0, 5);
      try {
        window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // Search remains usable when browser storage is unavailable.
      }
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(window.localStorage.getItem(RECENT_SEARCHES_KEY) ?? '[]');
      if (Array.isArray(stored)) {
        setRecentSearches(stored.filter((value): value is string => typeof value === 'string' && value.trim().length > 0).slice(0, 5));
      }
    } catch {
      setRecentSearches([]);
    }
  }, []);

  useEffect(() => {
    const handleOpenRequest = (event: Event) => {
      const detail = (event as CustomEvent<{ opener?: HTMLElement | null }>).detail;
      openSearch(detail?.opener);
    };
    window.addEventListener(GLOBAL_SEARCH_EVENT, handleOpenRequest);
    return () => window.removeEventListener(GLOBAL_SEARCH_EVENT, handleOpenRequest);
  }, [openSearch]);

  useEffect(() => {
    if (window.location.pathname.replace(/\/+$/, '/') !== '/search/') return;
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get('q') ?? params.get('query') ?? '');
    setCategory(categoryFromValue(params.get('type') ?? params.get('kind')));
    openerRef.current = document.querySelector<HTMLElement>('.global-search-trigger');
    setIsOpen(true);
  }, []);

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      const isSearchShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.altKey;
      if (!isSearchShortcut) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, [contenteditable="true"]'))) return;
      if (isOpen) return;
      event.preventDefault();
      openSearch();
    }

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [isOpen, openSearch]);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    const body = document.body;
    const scrollPosition = window.scrollY;
    const previousOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    if (dialog && !dialog.open) dialog.showModal();
    inputRef.current?.focus();

    return () => {
      if (dialog?.open) dialog.close();
      body.style.overflow = previousOverflow;
      window.scrollTo(0, scrollPosition);
      if (!skipFocusRestoreRef.current && openerRef.current?.isConnected) {
        requestAnimationFrame(() => openerRef.current?.focus({ preventScroll: true }));
      }
      skipFocusRestoreRef.current = false;
    };
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(-1);
    resultLinksRef.current = [];
    setVisibleCounts({ philosopher: INITIAL_GROUP_LIMIT, idea: INITIAL_GROUP_LIMIT, work: INITIAL_GROUP_LIMIT });
  }, [normalizedQuery, category]);

  useEffect(() => {
    if (!isOpen || !normalizedQuery || results.length === 0) return;
    const timer = window.setTimeout(() => rememberSearch(query), 550);
    return () => window.clearTimeout(timer);
  }, [isOpen, normalizedQuery, query, rememberSearch, results.length]);

  function finishImmediately() {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
    setIsClosing(false);
    setIsOpen(false);
  }

  function handleInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && visibleResults.length > 0) {
      event.preventDefault();
      setActiveIndex((current) => {
        const next = Math.min(current + 1, visibleResults.length - 1);
        requestAnimationFrame(() => resultLinksRef.current[next]?.scrollIntoView({ block: 'nearest' }));
        return next;
      });
    } else if (event.key === 'ArrowUp' && visibleResults.length > 0) {
      event.preventDefault();
      setActiveIndex((current) => {
        const next = Math.max(0, current - 1);
        requestAnimationFrame(() => resultLinksRef.current[next]?.scrollIntoView({ block: 'nearest' }));
        return next;
      });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex >= 0) resultLinksRef.current[activeIndex]?.click();
      else rememberSearch(query);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeSearch();
    }
  }

  function chooseCategory(nextCategory: SearchCategory) {
    setCategory(nextCategory);
    inputRef.current?.focus();
  }

  function clearSearch() {
    setQuery('');
    setCategory('all');
    inputRef.current?.focus();
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        className="global-search-dialog"
        aria-labelledby="global-search-title"
        data-closing={isClosing ? 'true' : undefined}
        onCancel={(event) => { event.preventDefault(); closeSearch(); }}
        onClick={(event) => { if (event.target === event.currentTarget) closeSearch(); }}
        onKeyDown={(event) => {
          if (event.key === 'Tab') {
            const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
              'button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
            )).filter((element) => element.getClientRects().length > 0);
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first && last) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last && first) {
              event.preventDefault();
              first.focus();
            }
          }
          if (event.key === 'Escape') {
            event.preventDefault();
            closeSearch();
          }
        }}
      >
        <div className="global-search-panel">
          <header className="global-search-panel__header">
            <div>
              <p className="eyebrow">Discover the collection</p>
              <h2 id="global-search-title">What are you seeking?</h2>
            </div>
            <button className="global-search-close" type="button" aria-label="Close search" onClick={closeSearch}>
              <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </header>

          <form className="global-search-form" role="search" onSubmit={(event) => { event.preventDefault(); rememberSearch(query); }}>
            <label className="visually-hidden" htmlFor="global-search-query">Search philosophers, ideas, and works</label>
            <input
              ref={inputRef}
              id="global-search-query"
              type="search"
              role="searchbox"
              placeholder="Search philosophers, ideas, and works..."
              autoComplete="off"
              value={query}
              aria-activedescendant={activeIndex >= 0 ? 'global-search-result-' + activeIndex : undefined}
              onChange={(event) => setQuery(event.currentTarget.value)}
              onKeyDown={handleInputKeyDown}
            />
            <button type="button" className="global-search-clear" disabled={!query} onClick={clearSearch}>
              Clear query
            </button>
          </form>

          <div className="global-search-categories" role="group" aria-label="Search categories">
            {searchCategories.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-label={label}
                aria-pressed={category === value}
                onClick={() => chooseCategory(value)}
              >
                <span>{label}</span>
                <span className="global-search-category-count" aria-hidden="true">{categoryCounts[value]}</span>
              </button>
            ))}
          </div>

          <div className="global-search-results">
            <p className="global-search-status" role="status" aria-atomic="true">
              {normalizedQuery
                ? `${results.length} ${results.length === 1 ? 'matching entry' : 'matching entries'}`
                : `${libraryEntries.length} published entries in the collection`}
            </p>

            {!normalizedQuery ? (
              <div className="global-search-discovery">
                {recentSearches.length > 0 && (
                  <section className="global-search-discovery__section" aria-labelledby="global-search-recent-title">
                    <div className="global-search-discovery__heading">
                      <h3 id="global-search-recent-title">Recent searches</h3>
                      <button type="button" onClick={() => {
                        setRecentSearches([]);
                        try { window.localStorage.removeItem(RECENT_SEARCHES_KEY); } catch { /* Storage is optional. */ }
                      }}>Clear recent searches</button>
                    </div>
                    <ul className="global-search-chips">
                      {recentSearches.map((recent) => (
                        <li key={recent}>
                          <button type="button" aria-label={'Use recent search: ' + recent} onClick={() => { setCategory('all'); setQuery(recent); inputRef.current?.focus(); }}>{recent}</button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <section className="global-search-discovery__section" aria-labelledby="global-search-suggested-title">
                  <h3 id="global-search-suggested-title">Suggested searches</h3>
                  <ul className="global-search-chips">
                    {suggestions.map((entry) => (
                      <li key={entry.kind + ':' + entry.slug}>
                        <button type="button" aria-label={'Search ' + entry.title} onClick={() => { setCategory('all'); setQuery(entry.title); inputRef.current?.focus(); }}>{entry.title}</button>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            ) : results.length === 0 ? (
              <div className="global-search-empty">
                <p>No matching entries.</p>
                <p>Try a different name or concept.</p>
                <button type="button" onClick={clearSearch}>Reset search</button>
              </div>
            ) : (
              <div className="global-search-groups">
                {groupedResults.filter(({ entries }) => entries.length > 0).map(({ kind, label, entries }) => {
                  const limit = visibleCounts[kind];
                  const shownEntries = entries.slice(0, limit);
                  const offset = groupedResults
                    .filter((group) => groups.findIndex((item) => item.kind === group.kind) < groups.findIndex((item) => item.kind === kind))
                    .reduce((total, group) => total + group.entries.slice(0, visibleCounts[group.kind]).length, 0);

                  return (
                    <section className="global-search-group" key={kind} role="region" aria-label={label}>
                      <div className="global-search-group__heading">
                        <h2>{label}</h2>
                        <span>{entries.length} {entries.length === 1 ? 'entry' : 'entries'}</span>
                      </div>
                      <ul>
                        {shownEntries.map(({ entry }, index) => {
                          const resultIndex = offset + index;
                          return (
                            <li key={entry.kind + ':' + entry.slug}>
                              <a
                                id={'global-search-result-' + resultIndex}
                                ref={(element) => { resultLinksRef.current[resultIndex] = element; }}
                                className="global-search-result"
                                href={entryHref(entry)}
                                aria-label={entry.title}
                                aria-current={activeIndex === resultIndex ? 'true' : undefined}
                                onClick={() => { rememberSearch(query); skipFocusRestoreRef.current = true; finishImmediately(); }}
                              >
                                <ResultArtwork entry={entry} />
                                <span className="global-search-result__copy">
                                  <span className="global-search-result__title">{entry.title}</span>
                                  <span className="global-search-result__metadata">{resultMetadata(entry)}</span>
                                </span>
                                <span className="global-search-result__type">{entryKindLabel(entry.kind)}</span>
                                <span className="global-search-result__arrow" aria-hidden="true">↗</span>
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                      {entries.length > limit && (
                        <button
                          className="global-search-show-more"
                          type="button"
                          onClick={() => setVisibleCounts((current) => ({
                            ...current,
                            [kind]: Math.min(current[kind] + GROUP_INCREMENT, entries.length),
                          }))}
                        >
                          Show more {label}
                        </button>
                      )}
                      {limit > INITIAL_GROUP_LIMIT && entries.length > INITIAL_GROUP_LIMIT && (
                        <button
                          className="global-search-show-more"
                          type="button"
                          onClick={() => setVisibleCounts((current) => ({ ...current, [kind]: INITIAL_GROUP_LIMIT }))}
                        >
                          Show fewer {label}
                        </button>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

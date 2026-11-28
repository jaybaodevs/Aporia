import { useCallback, useEffect, useState } from 'react';

export const directoryPageSizes = [12, 24, 48] as const;

export type DirectoryState = {
  query: string;
  filters: Record<string, string>;
  sort: string;
  pageSize: number;
  page: number;
};

export type DirectoryStateConfig = {
  filters: Record<string, readonly string[]>;
  sorts: readonly string[];
  defaultSort: string;
};

export type HistoryMethod = 'pushState' | 'replaceState';

export function initialDirectoryState(config: DirectoryStateConfig): DirectoryState {
  return {
    query: '',
    filters: Object.fromEntries(Object.keys(config.filters).map((key) => [key, 'all'])),
    sort: config.defaultSort,
    pageSize: 12,
    page: 1,
  };
}

export function readDirectoryState(params: URLSearchParams, config: DirectoryStateConfig): DirectoryState {
  const pageSize = Number(params.get('perPage'));
  const page = Number(params.get('page'));
  const filters = Object.fromEntries(Object.entries(config.filters).map(([key, values]) => {
    const candidate = params.get(key);
    return [key, candidate && values.includes(candidate) ? candidate : 'all'];
  }));
  const sort = params.get('sort');

  return {
    query: params.get('q') ?? '',
    filters,
    sort: sort && config.sorts.includes(sort) ? sort : config.defaultSort,
    pageSize: directoryPageSizes.find((size) => size === pageSize) ?? 12,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function writeDirectoryState(state: DirectoryState, config: DirectoryStateConfig, method: HistoryMethod) {
  const url = new URL(window.location.href);
  for (const key of ['q', 'sort', 'perPage', 'page', ...Object.keys(config.filters)]) url.searchParams.delete(key);
  if (state.query.trim()) url.searchParams.set('q', state.query.trim());
  for (const [key, value] of Object.entries(state.filters)) {
    if (value !== 'all') url.searchParams.set(key, value);
  }
  if (state.sort !== config.defaultSort) url.searchParams.set('sort', state.sort);
  if (state.pageSize !== 12) url.searchParams.set('perPage', String(state.pageSize));
  if (state.page !== 1) url.searchParams.set('page', String(state.page));
  window.history[method]({}, '', url);
}

export function useDirectoryState(config: DirectoryStateConfig) {
  const [state, setState] = useState(() => initialDirectoryState(config));

  useEffect(() => {
    const restore = () => setState(readDirectoryState(new URLSearchParams(window.location.search), config));
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [config]);

  const update = useCallback((next: DirectoryState, method: HistoryMethod = 'pushState') => {
    setState(next);
    writeDirectoryState(next, config, method);
  }, [config]);

  return { state, update };
}

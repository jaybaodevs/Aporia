import type { ReactElement } from 'react';
import SiteLayout from '../resources/js/components/site-layout';
import AboutPage from '../resources/js/pages/about';
import CollectionPage from '../resources/js/pages/collection';
import EntryPage from '../resources/js/pages/entry';
import HomePage from '../resources/js/pages/home';
import NotFoundPage from '../resources/js/pages/not-found';
import SearchPage from '../resources/js/pages/search';
import {
  entryHref,
  libraryEntries,
  validateLibraryEntries,
  type EntryKind,
  type LibraryEntry,
} from '../resources/js/content/library';

export type SitePage = {
  path: string;
  title: string;
  description: string;
  statusCode: number;
  element: ReactElement;
};

function normalizePath(pathname: string): string {
  const path = pathname.split(/[?#]/, 1)[0].replace(/\/+/g, '/');
  if (path === '/') return '/';
  return path.replace(/\/+$/, '') + '/';
}

function page(
  path: string,
  title: string,
  description: string,
  content: ReactElement,
  statusCode = 200,
): SitePage {
  return {
    path,
    title,
    description,
    statusCode,
    element: <SiteLayout>{content}</SiteLayout>,
  };
}

function collectionPage(kind: EntryKind): SitePage {
  if (kind === 'philosopher') {
    return page(
      '/philosophers/',
      'Philosophers | Aporia',
      'Read sourced introductions to philosophers and their work.',
      <CollectionPage
        kind="philosopher"
        title="Philosophers"
        introduction="Meet thinkers through the lives, works, and questions that shaped their writing."
      />,
    );
  }

  if (kind === 'idea') {
    return page(
      '/ideas/',
      'Ideas | Aporia',
      'Explore philosophical ideas with context and sources.',
      <CollectionPage
        kind="idea"
        title="Ideas"
        introduction="Approach philosophical concepts through their histories, meanings, and disagreements."
      />,
    );
  }

  return page(
    '/library/',
    'Library | Aporia',
    'Browse philosophical works and rights-aware reading links.',
    <CollectionPage
      kind="work"
      title="Library"
      introduction="Find works, editions, translators, and lawful ways to read beyond Aporia."
    />,
  );
}

function entryPage(entry: LibraryEntry): SitePage {
  return page(
    entryHref(entry),
    entry.title + ' | Aporia',
    entry.summary,
    <EntryPage entry={entry} />,
  );
}

export function resolveSitePage(pathname: string): SitePage {
  validateLibraryEntries();
  const path = normalizePath(pathname);

  if (path === '/') {
    return page(
      '/',
      'Aporia — The Pursuit of Understanding',
      'A considered place to explore philosophers, ideas, and works through careful introductions and sources.',
      <HomePage />,
    );
  }

  if (path === '/philosophers/') return collectionPage('philosopher');
  if (path === '/ideas/') return collectionPage('idea');
  if (path === '/library/') return collectionPage('work');

  if (path === '/search/') {
    return page(
      '/search/',
      'Search the Library | Aporia',
      'Search Aporia’s current collection of philosophers, ideas, and works.',
      <SearchPage />,
    );
  }

  if (path === '/about/') {
    return page(
      '/about/',
      'About | Aporia',
      'Learn about Aporia’s editorial approach to philosophical reading.',
      <AboutPage />,
    );
  }

  if (path === '/404.html') {
    return page(
      '/404.html',
      'Page Not Found | Aporia',
      'The page may have moved, or it may not be part of this library.',
      <NotFoundPage />,
      404,
    );
  }

  const entry = libraryEntries.find((candidate) => entryHref(candidate) === path);
  if (entry) return entryPage(entry);

  return page(
    path,
    'Page Not Found | Aporia',
    'The page may have moved, or it may not be part of this library.',
    <NotFoundPage />,
    404,
  );
}

export function staticSitePaths(): string[] {
  return [
    '/',
    '/philosophers/',
    '/ideas/',
    '/library/',
    '/search/',
    '/about/',
    ...libraryEntries.map(entryHref),
    '/404.html',
  ];
}

import type { EntrySource } from './library';

export function encyclopediaSource(title: string, slug: string): EntrySource {
  return {
    label: 'Stanford Encyclopedia of Philosophy: ' + title,
    href: 'https://plato.stanford.edu/entries/' + slug + '/',
  };
}

export function gutenbergSource(title: string, ebookId: number): EntrySource {
  return {
    label: 'Project Gutenberg: ' + title,
    href: 'https://www.gutenberg.org/ebooks/' + ebookId,
  };
}

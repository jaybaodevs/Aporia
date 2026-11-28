import type { RefObject } from 'react';

export function DirectoryHeader({
  breadcrumb,
  title,
  introduction,
  className = '',
}: {
  breadcrumb: string;
  title: string;
  introduction: string;
  className?: string;
}) {
  return (
    <header className={['page-heading', 'directory-page-heading', className].filter(Boolean).join(' ')}>
      <p className="eyebrow directory-page-heading__breadcrumb">{breadcrumb}</p>
      <h1>{title}</h1>
      <p className="page-heading__intro">{introduction}</p>
    </header>
  );
}

export function pageNumbers(page: number, pageCount: number): Array<number | 'ellipsis-start' | 'ellipsis-end'> {
  if (pageCount <= 5) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const visible = [...pages].filter((value) => value >= 1 && value <= pageCount).sort((a, b) => a - b);
  const result: Array<number | 'ellipsis-start' | 'ellipsis-end'> = [];
  visible.forEach((value, index) => {
    if (index > 0 && value - visible[index - 1] > 1) {
      result.push(index === 1 ? 'ellipsis-start' : 'ellipsis-end');
    }
    result.push(value);
  });
  return result;
}

export function DirectoryPagination({
  page,
  pageCount,
  first,
  end,
  total,
  noun,
  toolbarRef,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  first: number;
  end: number;
  total: number;
  noun: string;
  toolbarRef: RefObject<HTMLElement | null>;
  onPageChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;

  function navigate(nextPage: number) {
    onPageChange(nextPage);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    toolbarRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  return (
    <nav className="directory-pagination" aria-label={noun + ' pages'}>
      <p>Showing {first}–{end} of {total} {noun}</p>
      <div className="directory-pagination__controls">
        <button type="button" onClick={() => navigate(page - 1)} disabled={page === 1} aria-label="Previous page">Previous</button>
        {pageNumbers(page, pageCount).map((item) => typeof item === 'number' ? (
          <button
            key={item}
            type="button"
            onClick={() => navigate(item)}
            aria-label={'Page ' + item}
            aria-current={item === page ? 'page' : undefined}
          >{item}</button>
        ) : <span key={item} aria-hidden="true">…</span>)}
        <button type="button" onClick={() => navigate(page + 1)} disabled={page === pageCount} aria-label="Next page">Next</button>
      </div>
    </nav>
  );
}

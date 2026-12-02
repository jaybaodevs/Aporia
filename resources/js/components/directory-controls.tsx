import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from 'react';

export type DirectorySelectOption = { value: string; label: string };

export function DirectorySelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly DirectorySelectOption[];
  onChange: (value: string) => void;
}) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, options.findIndex((option) => option.value === value)));
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selected = options[selectedIndex];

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

  function openMenu() {
    setActiveIndex(selectedIndex);
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !open) {
      event.preventDefault();
      openMenu();
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  function handleOptionKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown') nextIndex = (index + 1) % options.length;
    if (event.key === 'ArrowUp') nextIndex = (index - 1 + options.length) % options.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = options.length - 1;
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
    <div className="directory-select">
      <span className="directory-select__label" id={`${id}-label`}>{label}</span>
      <div className="directory-select__control" ref={rootRef}>
        <button
          className="directory-select__trigger"
          type="button"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={`${id}-menu`}
          onClick={() => open ? setOpen(false) : openMenu()}
          onKeyDown={handleTriggerKeyDown}
          ref={triggerRef}
        >
          <span>{selected?.label ?? value}</span>
          <span className="directory-select__chevron" aria-hidden="true" />
        </button>
        {open && (
          <div className="directory-select__menu" id={`${id}-menu`} role="menu" aria-labelledby={`${id}-label`}>
            {options.map((option, index) => (
              <button
                className="directory-select__option"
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
    <header className={['page-heading', 'directory-page-heading', className].filter(Boolean).join(' ')} data-scroll-reveal>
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

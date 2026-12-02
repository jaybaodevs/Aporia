import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type DirectorySelectOption = { value: string; label: string };

function dropdownCloseDurationMs() {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--dropdown-close-duration').trim();
  const amount = Number.parseFloat(value);
  if (!Number.isFinite(amount)) return 150;
  if (value.endsWith('ms')) return amount;
  if (value.endsWith('s')) return amount * 1000;
  return 150;
}

export function DirectorySelect({
  label,
  menuHeading,
  value,
  options,
  onChange,
}: {
  label: string;
  menuHeading?: string;
  value: string;
  options: readonly DirectorySelectOption[];
  onChange: (value: string) => void;
}) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [open, setOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuSide, setMenuSide] = useState<'bottom' | 'top'>('bottom');
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, options.findIndex((option) => option.value === value)));
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selected = options[selectedIndex];

  useEffect(() => {
    if (open || !menuMounted) return;
    const closeTimer = window.setTimeout(() => setMenuMounted(false), dropdownCloseDurationMs());
    return () => window.clearTimeout(closeTimer);
  }, [menuMounted, open]);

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

  useClientLayoutEffect(() => {
    if (!open || !menuMounted) return;
    const trigger = triggerRef.current;
    const menu = rootRef.current?.querySelector<HTMLElement>('.directory-select__menu');
    if (!trigger || !menu) return;

    const updatePosition = () => {
      const triggerBounds = trigger.getBoundingClientRect();
      const menuStyles = getComputedStyle(menu);
      const menuGap = Number.parseFloat(menuStyles.getPropertyValue('--dropdown-menu-gap')) || 0;
      const menuMaxHeight = Number.parseFloat(menuStyles.maxHeight) || menu.scrollHeight;
      const estimatedHeight = Math.min(menu.scrollHeight, menuMaxHeight);
      const spaceAbove = Math.max(0, triggerBounds.top - menuGap);
      const spaceBelow = Math.max(0, window.innerHeight - triggerBounds.bottom - menuGap);
      const fitsBelow = spaceBelow >= estimatedHeight;
      const fitsAbove = spaceAbove >= estimatedHeight;
      const side: 'bottom' | 'top' = fitsBelow || (!fitsAbove && spaceBelow >= spaceAbove) ? 'bottom' : 'top';
      const availableHeight = side === 'top' ? spaceAbove : spaceBelow;

      menu.style.setProperty('--dropdown-available-height', `${availableHeight}px`);
      setMenuSide((current) => current === side ? current : side);
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, { passive: true });
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
    };
  }, [menuMounted, open]);

  function openMenu() {
    rootRef.current?.querySelector<HTMLElement>('.directory-select__menu')?.style.removeProperty('--dropdown-available-height');
    setMenuMounted(true);
    setActiveIndex(selectedIndex);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    closeMenu();
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !open) {
      event.preventDefault();
      openMenu();
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      closeMenu();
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
      closeMenu();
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
          onClick={() => open ? closeMenu() : openMenu()}
          onKeyDown={handleTriggerKeyDown}
          ref={triggerRef}
        >
          <span>{selected?.label ?? value}</span>
          <span className="directory-select__chevron" aria-hidden="true" />
        </button>
        {menuMounted && (
          <div
            className="directory-select__menu"
            id={`${id}-menu`}
            role="menu"
            aria-labelledby={`${id}-label`}
            aria-hidden={!open}
            inert={!open}
            data-state={open ? 'open' : 'closed'}
            data-side={menuSide}
          >
            {menuHeading && <p className="directory-select__menu-heading" aria-hidden="true">{menuHeading}</p>}
            {options.map((option, index) => (
              <button
                className={['directory-select__option', /^all\b/i.test(option.label) && 'directory-select__option--general'].filter(Boolean).join(' ')}
                type="button"
                role="menuitemradio"
                aria-checked={option.value === value}
                key={option.value}
                style={{ '--dropdown-option-index': index } as CSSProperties}
                onClick={() => choose(index)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                ref={(element) => { optionRefs.current[index] = element; }}
                tabIndex={index === activeIndex ? 0 : -1}
              >
                <span>{option.label}</span>
                <span className="directory-select__check" aria-hidden="true">{option.value === value ? '✓' : ''}</span>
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

import { useEffect, useRef, useState, type RefObject } from 'react';
import type { CitationRef, EntrySection, EntrySource } from '../content/library';
import { formatCitationLocator } from '../content/citation-presentation.mjs';

export type ReadingOutlineSection = {
  id: string;
  heading: string;
  key: string;
  sectionNumber?: string;
  parentId?: string;
};

type OutlineTreeNode = { section: ReadingOutlineSection; children: OutlineTreeNode[] };

export function headingSlug(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'section';
}

export function createSectionId(heading: string, ids: Map<string, number>, namespace = 'profile') {
  const slug = headingSlug(heading);
  const count = ids.get(slug) ?? 0;
  ids.set(slug, count + 1);
  return namespace + '-section-' + slug + (count ? '-' + (count + 1) : '');
}

export function useReadingProgress(proseRef: RefObject<HTMLDivElement | null>) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const prose = proseRef.current;
      if (!prose) return;
      const bounds = prose.getBoundingClientRect();
      const start = bounds.top + window.scrollY;
      const end = Math.max(start, start + prose.scrollHeight - window.innerHeight);
      const range = end - start;
      const next = range > 0
        ? Math.round(Math.min(1, Math.max(0, (window.scrollY - start) / range)) * 100)
        : window.scrollY >= start ? 100 : 0;
      setProgress(next);
    };
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };
    const resizeObserver = typeof ResizeObserver === 'function' && proseRef.current
      ? new ResizeObserver(update)
      : null;
    resizeObserver?.observe(proseRef.current!);
    measure();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('pageshow', update);
    window.addEventListener('hashchange', update);
    window.addEventListener('popstate', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('pageshow', update);
      window.removeEventListener('hashchange', update);
      window.removeEventListener('popstate', update);
      resizeObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [proseRef]);
  return progress;
}

export function CitationParagraphs({ paragraphs, paragraphCitations, sources, sourcePrefix = 'profile-source-' }: {
  paragraphs: string[];
  paragraphCitations?: CitationRef[][];
  sources: EntrySource[];
  sourcePrefix?: string;
}) {
  return <>{paragraphs.map((paragraph, index) => (
    <p key={index}>
      {paragraph}
      {paragraphCitations?.[index]?.map((citation) => {
        const sourceIndex = sources.findIndex((source) => source.id === citation.sourceId);
        if (sourceIndex < 0) return null;
        const source = sources[sourceIndex];
        const locator = citation.locator ? formatCitationLocator(citation.locator) : '';
        const label = source.label + (locator ? ', ' + locator : '');
        return <sup className="profile-inline-citation" key={citation.sourceId + ':' + citation.locator}><a href={'#' + sourcePrefix + source.id} aria-label={'Source ' + (sourceIndex + 1) + ': ' + label}>[{sourceIndex + 1}{locator ? ', ' + locator : ''}]</a></sup>;
      })}
    </p>
  ))}</>;
}

export function buildReadingOutline(
  sections: EntrySection[],
  namespace = 'profile',
  appended: Array<{ id: string; heading: string; key: string }> = [],
) {
  const ids = new Map<string, number>();
  const outline: ReadingOutlineSection[] = [];
  let sectionNumber = 0;
  sections.forEach((section, sectionIndex) => {
    const id = createSectionId(section.heading, ids, namespace);
    outline.push({ id, heading: section.heading, key: 'section-' + sectionIndex, sectionNumber: String(++sectionNumber).padStart(2, '0') });
    section.subsections?.forEach((subsection, subsectionIndex) => {
      outline.push({
        id: createSectionId(subsection.heading, ids, namespace),
        heading: subsection.heading,
        key: 'section-' + sectionIndex + '-subsection-' + subsectionIndex,
        parentId: id,
      });
    });
  });
  appended.forEach((section) => outline.push({ ...section, sectionNumber: String(++sectionNumber).padStart(2, '0') }));
  return outline;
}

export function EditorialSectionHeading({ title, sectionNumber, label }: {
  title: string;
  sectionNumber?: string;
  label?: string;
}) {
  const comparable = (value: string) => value.toLocaleLowerCase().replace(/[.:]+$/, '').trim();
  const showLabel = label && comparable(label) !== comparable(title);
  return (
    <div className="editorial-section-heading">
      {sectionNumber && <span className="editorial-section-heading__number" aria-hidden="true">{sectionNumber}</span>}
      <div className="editorial-section-heading__copy">
        {showLabel && <p className="eyebrow">{label}</p>}
        <h2>{title}</h2>
      </div>
    </div>
  );
}

export function ArticleContents({ sections, articleTitle, introHref, activeId, progress, onSelect, className = 'philosopher-profile__contents' }: {
  sections: ReadingOutlineSection[];
  articleTitle: string;
  introHref: string;
  activeId: string;
  progress: number;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const [contentsOpen, setContentsOpen] = useState(false);
  const [contentsReady, setContentsReady] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(() => new Set());
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => setContentsReady(true), []);

  useEffect(() => {
    const active = sections.find((section) => section.id === activeId);
    if (!active?.parentId || !collapsedSections.has(active.parentId)) return;
    setCollapsedSections((current) => {
      const next = new Set(current);
      next.delete(active.parentId!);
      return next;
    });
  }, [activeId, sections, collapsedSections]);

  useEffect(() => {
    const list = listRef.current;
    const activeLink = list?.querySelector<HTMLAnchorElement>('a[aria-current="location"]');
    if (!list || !activeLink) return;
    const listBounds = list.getBoundingClientRect();
    const linkBounds = activeLink.getBoundingClientRect();
    if (linkBounds.top < listBounds.top + 2) list.scrollTop -= listBounds.top + 2 - linkBounds.top;
    else if (linkBounds.bottom > listBounds.bottom - 2) list.scrollTop += linkBounds.bottom - listBounds.bottom + 2;
  }, [activeId]);

  if (sections.length < 2) return null;

  const roots: OutlineTreeNode[] = [];
  const items = new Map<string, OutlineTreeNode>();
  sections.forEach((section) => {
    const item: OutlineTreeNode = { section, children: [] };
    items.set(section.id, item);
    if (section.parentId) items.get(section.parentId)?.children.push(item);
    else roots.push(item);
  });

  const navigationId = className + '-navigation';
  const renderItems = (outlineItems: OutlineTreeNode[], nested = false) => outlineItems.map(({ section, children }) => {
    const collapsed = collapsedSections.has(section.id);
    const subsectionListId = className + '-subsections-' + section.id;
    return (
      <li className={nested ? className + '-item--nested' : children.length > 0 ? 'editorial-contents__group' : undefined} key={section.id}>
        <div className="editorial-contents__item-row">
          <a
            href={'#' + section.id}
            aria-current={activeId === section.id ? 'location' : undefined}
            onClick={() => onSelect(section.id)}
          >
            {!nested && section.sectionNumber && <span className="editorial-contents__number" aria-hidden="true">{section.sectionNumber}</span>}
            {section.heading}
          </a>
          {children.length > 0 && <button
            type="button"
            className="editorial-contents__group-toggle"
            aria-label={`${collapsed ? 'Expand' : 'Collapse'} subsections for ${section.heading}`}
            aria-expanded={!collapsed}
            aria-controls={subsectionListId}
            onClick={() => setCollapsedSections((current) => {
              const next = new Set(current);
              if (next.has(section.id)) next.delete(section.id);
              else next.add(section.id);
              return next;
            })}
          >{collapsed ? '+' : '−'}</button>}
        </div>
        {children.length > 0 && <ol id={subsectionListId} hidden={collapsed}>{renderItems(children, true)}</ol>}
      </li>
    );
  });

  return (
    <aside className={className} data-open={contentsOpen} data-ready={contentsReady}>
      <button className={className + '-toggle'} type="button" aria-expanded={contentsOpen} aria-controls={navigationId} onClick={() => setContentsOpen(!contentsOpen)}>
        On this page <span aria-hidden="true">{contentsOpen ? '−' : '+'}</span>
      </button>
      <div className="editorial-contents__overview">
        <p className="eyebrow">On this page</p>
        <p className="editorial-contents__article-title" data-editorial-article-title>{articleTitle}</p>
        <div className="philosopher-profile__progress" role="progressbar" aria-label="Reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <span style={{ transform: 'scaleX(' + progress / 100 + ')' }} />
        </div>
        <span className="philosopher-profile__progress-label">Reading progress · {progress}%</span>
      </div>
      <nav id={navigationId} aria-label="On this page">
        <ol className={className + '-list'} ref={listRef} tabIndex={0} aria-label="Article sections">
          {renderItems(roots)}
        </ol>
        <a className="editorial-contents__introduction" href={introHref}>Back to introduction</a>
      </nav>
    </aside>
  );
}

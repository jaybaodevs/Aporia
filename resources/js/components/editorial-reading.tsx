import { useEffect, useRef, useState, type RefObject } from 'react';
import type { CitationRef, EntrySection, EntrySource } from '../content/library';
import { formatCitationLocator } from '../content/citation-presentation.mjs';

export type ReadingOutlineSection = {
  id: string;
  heading: string;
  key: string;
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
    const update = () => {
      const prose = proseRef.current;
      if (!prose) return;
      const bounds = prose.getBoundingClientRect();
      const start = bounds.top + window.scrollY;
      const length = prose.offsetHeight;
      setProgress(length > 0 ? Math.round(Math.min(1, Math.max(0, (window.scrollY - start) / length)) * 100) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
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
  sections.forEach((section, sectionIndex) => {
    const id = createSectionId(section.heading, ids, namespace);
    outline.push({ id, heading: section.heading, key: 'section-' + sectionIndex });
    section.subsections?.forEach((subsection, subsectionIndex) => {
      outline.push({
        id: createSectionId(subsection.heading, ids, namespace),
        heading: subsection.heading,
        key: 'section-' + sectionIndex + '-subsection-' + subsectionIndex,
        parentId: id,
      });
    });
  });
  outline.push(...appended);
  return outline;
}

export function ArticleContents({ sections, activeId, progress, onSelect, className = 'philosopher-profile__contents' }: {
  sections: ReadingOutlineSection[];
  activeId: string;
  progress: number;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const [contentsOpen, setContentsOpen] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);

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

  const renderItems = (outlineItems: OutlineTreeNode[], nested = false) => outlineItems.map(({ section, children }) => (
    <li className={nested ? className + '-item--nested' : undefined} key={section.id}>
      <a
        href={'#' + section.id}
        aria-current={activeId === section.id ? 'location' : undefined}
        onClick={() => onSelect(section.id)}
      >
        {section.heading}
      </a>
      {children.length > 0 && <ol>{renderItems(children, true)}</ol>}
    </li>
  ));

  return (
    <aside className={className} data-open={contentsOpen}>
      <button className={className + '-toggle'} type="button" aria-expanded={contentsOpen} onClick={() => setContentsOpen(!contentsOpen)}>
        On this page <span aria-hidden="true">{contentsOpen ? '−' : '+'}</span>
      </button>
      <nav aria-label="On this page">
        <p className="eyebrow">On this page</p>
        <ol className={className + '-list'} ref={listRef} tabIndex={0} aria-label="Article sections">
          {renderItems(roots)}
        </ol>
        <div
          className="philosopher-profile__progress"
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <span style={{ transform: 'scaleX(' + progress / 100 + ')' }} />
        </div>
        <span className="philosopher-profile__progress-label">Reading progress · {progress}%</span>
      </nav>
    </aside>
  );
}

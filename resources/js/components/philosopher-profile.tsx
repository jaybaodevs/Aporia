import { useEffect, useMemo, useRef, useState } from 'react';
import EntryArtwork from './entry-artwork';
import { IdeaCard } from './idea-directory';
import { WorkCard } from './work-directory';
import { collectionHref, libraryEntries, type CitationRef, type EntrySection, type IdeaEntry, type PhilosopherEntry, type WorkEntry } from '../content/library';
import { formatCitationLocator } from '../content/citation-presentation.mjs';

type ProfileSection = {
  id: string;
  heading: string;
  key: string;
  parentId?: string;
};

function createSectionId(heading: string, ids: Map<string, number>) {
  const slug = headingSlug(heading);
  const count = ids.get(slug) ?? 0;
  ids.set(slug, count + 1);
  return `profile-section-${slug}${count ? '-' + (count + 1) : ''}`;
}

function Paragraphs({ paragraphs, paragraphCitations, sources }: {
  paragraphs: string[];
  paragraphCitations?: CitationRef[][];
  sources: PhilosopherEntry['sources'];
}) {
  return <>{paragraphs.map((paragraph, index) => (
    <p key={index}>
      {paragraph}
      {paragraphCitations?.[index]?.map((citation) => {
        const sourceIndex = sources.findIndex((source) => source.id === citation.sourceId);
        if (sourceIndex < 0) return null;
        const source = sources[sourceIndex];
        const locator = citation.locator ? formatCitationLocator(citation.locator) : '';
        const label = `${source.label}${locator ? ', ' + locator : ''}`;
        return <sup className="profile-inline-citation" key={citation.sourceId + ':' + citation.locator}><a href={`#profile-source-${source.id}`} aria-label={`Source ${sourceIndex + 1}: ${label}`}>[{sourceIndex + 1}{locator ? `, ${locator}` : ''}]</a></sup>;
      })}
    </p>
  ))}</>;
}

function headingSlug(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'section';
}

function useProfileProgress(proseRef: React.RefObject<HTMLDivElement | null>) {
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

function ArticleContents({ sections, activeId, progress, onSelect }: {
  sections: ProfileSection[];
  activeId: string;
  progress: number;
  onSelect: (id: string) => void;
}) {
  const [contentsOpen, setContentsOpen] = useState(false);
  if (sections.length < 2) return null;
  return (
    <aside className="philosopher-profile__contents" data-open={contentsOpen}>
      <button className="philosopher-profile__contents-toggle" type="button" aria-expanded={contentsOpen} onClick={() => setContentsOpen(!contentsOpen)}>
        On this page <span aria-hidden="true">{contentsOpen ? '−' : '+'}</span>
      </button>
      <nav aria-label="On this page">
        <p className="eyebrow">On this page</p>
        <ol>
          {sections.map((section) => (
            <li className={section.parentId ? 'philosopher-profile__contents-item--nested' : undefined} key={section.id}>
              <a
                href={'#' + section.id}
                aria-current={activeId === section.id ? 'location' : undefined}
                onClick={() => onSelect(section.id)}
              >
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
        <div
          className="philosopher-profile__progress"
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <span className="philosopher-profile__progress-label">Reading progress · {progress}%</span>
      </nav>
    </aside>
  );
}

export default function PhilosopherProfile({ entry }: { entry: PhilosopherEntry }) {
  const sections = useMemo<ProfileSection[]>(() => {
    const ids = new Map<string, number>();
    const outline: ProfileSection[] = [];
    const addSection = (section: EntrySection, sectionIndex: number) => {
      const id = createSectionId(section.heading, ids);
      outline.push({ id, heading: section.heading, key: `section-${sectionIndex}` });
      section.subsections?.forEach((subsection, subsectionIndex) => {
        outline.push({ id: createSectionId(subsection.heading, ids), heading: subsection.heading, key: `section-${sectionIndex}-subsection-${subsectionIndex}`, parentId: id });
      });
    };
    entry.sections.forEach((section, index) => addSection(section, index));
    if (entry.timeline?.length) outline.push({ id: 'profile-timeline', heading: 'A life in time', key: 'timeline' });
    if (entry.readingGuide?.length) outline.push({ id: 'profile-reading-guide', heading: 'A reading guide', key: 'reading-guide' });
    if (entry.relationships?.length) outline.push({ id: 'profile-relationships', heading: 'Intellectual relationships', key: 'relationships' });
    if (entry.sources.length > 0) outline.push({ id: 'profile-sources', heading: 'Sources and further reading', key: 'sources' });
    return outline;
  }, [entry.sections, entry.timeline, entry.readingGuide, entry.relationships, entry.sources.length]);
  const proseRef = useRef<HTMLDivElement>(null);
  const progress = useProfileProgress(proseRef);
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    setActiveId(sections[0]?.id ?? '');
    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((target): target is HTMLElement => target !== null);
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((item) => item.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]?.target.id) setActiveId(visible[0].target.id);
    }, { rootMargin: '-88px 0px -68% 0px', threshold: 0 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [sections]);

  const matchingWorks = libraryEntries.filter((candidate): candidate is WorkEntry =>
    candidate.kind === 'work' &&
    (candidate.author.toLocaleLowerCase() === entry.title.toLocaleLowerCase() ||
      Boolean(candidate.attribution?.toLocaleLowerCase().includes(entry.title.toLocaleLowerCase()))),
  );
  const works = matchingWorks.slice(0, 4);
  const canViewAllWorks = matchingWorks.some((work) => work.author.toLocaleLowerCase() === entry.title.toLocaleLowerCase());
  const discoveredIdeas = libraryEntries.filter((candidate): candidate is IdeaEntry => {
    if (candidate.kind !== 'idea') return false;
    const text = [candidate.summary, ...candidate.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.subsections ?? []).flatMap((subsection) => [subsection.heading, ...subsection.paragraphs])])].join(' ').toLocaleLowerCase();
    return text.includes(entry.title.toLocaleLowerCase());
  }).slice(0, 4);

  return (
    <div className="reading-page page-frame philosopher-profile">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><a href="/">Home</a></li>
          <li><a href={collectionHref('philosopher')}>Philosophers</a></li>
          <li aria-current="page">{entry.title}</li>
        </ol>
      </nav>

      <header className="philosopher-profile__hero">
        <div className="philosopher-profile__portrait">
          <EntryArtwork artwork={entry.artwork} placement="profile" />
        </div>
        <div className="philosopher-profile__introduction">
          <p className="eyebrow">Philosopher profile</p>
          <h1>{entry.title}</h1>
          <p className="philosopher-profile__summary">{entry.summary}</p>
          <dl className="philosopher-profile__metadata">
            <div><dt>Lifespan</dt><dd>{entry.lifespan}</dd></div>
          </dl>
          <div className="philosopher-profile__actions">
            <a className="text-link" href="#profile-article">Read the biography <span aria-hidden="true">↘</span></a>
            <a className="text-link" href="/philosophers/">Back to philosophers</a>
          </div>
        </div>
      </header>

      <article className="philosopher-profile__article" id="profile-article" aria-label={`${entry.title}: biography and sources`}>
        <ArticleContents sections={sections} activeId={activeId} progress={progress} onSelect={setActiveId} />
        <div className="philosopher-profile__prose" ref={proseRef}>
          {entry.sections.map((section, sectionIndex) => {
            const profileSection = sections.find((candidate) => candidate.key === `section-${sectionIndex}`)!;
            return (
              <section className="philosopher-profile__section" id={profileSection.id} key={profileSection.id}>
                <h2>{section.heading}</h2>
                <Paragraphs paragraphs={section.paragraphs} paragraphCitations={section.paragraphCitations} sources={entry.sources} />
                {section.subsections?.map((subsection, subsectionIndex) => {
                  const subsectionItem = sections.find((candidate) => candidate.key === `section-${sectionIndex}-subsection-${subsectionIndex}`)!;
                  return <section className="philosopher-profile__subsection" id={subsectionItem.id} key={subsectionItem.id}>
                    <h3>{subsection.heading}</h3>
                    <Paragraphs paragraphs={subsection.paragraphs} paragraphCitations={subsection.paragraphCitations} sources={entry.sources} />
                  </section>;
                })}
              </section>
            );
          })}
          {entry.timeline && entry.timeline.length > 0 && (
            <section className="philosopher-profile__section philosopher-profile__timeline" id="profile-timeline">
              <p className="eyebrow">A life in time</p><h2>A life in time.</h2>
              <ol>{entry.timeline.map((event, index) => <li key={`${event.date}:${index}`}>
                <time>{event.date}</time><p>{event.description}</p>
                {event.citations.map((citation) => {
                  const sourceIndex = entry.sources.findIndex((source) => source.id === citation.sourceId);
                  if (sourceIndex < 0) return null;
                    const locator = citation.locator ? formatCitationLocator(citation.locator) : '';
                  return <a className="profile-citation" key={citation.sourceId + citation.locator} href={`#profile-source-${citation.sourceId}`} aria-label={`Source ${sourceIndex + 1}`}>
                      [{sourceIndex + 1}{locator ? `, ${locator}` : ''}]
                  </a>;
                })}
              </li>)}</ol>
            </section>
          )}
          {entry.readingGuide && entry.readingGuide.length > 0 && (
            <section className="philosopher-profile__section philosopher-profile__reading-guide" id="profile-reading-guide">
              <p className="eyebrow">A considered route into the texts</p><h2>A reading guide.</h2>
              <ul>{entry.readingGuide.map((item, index) => {
                const work = item.workSlug ? libraryEntries.find((candidate): candidate is WorkEntry => candidate.kind === 'work' && candidate.slug === item.workSlug) : undefined;
                return <li key={`${item.audience}:${item.title}:${index}`}>
                  <p className="eyebrow">{item.audience === 'new-to-philosophy' ? 'New to philosophy' : item.audience === 'new-to-philosopher' ? `New to ${entry.title}` : item.audience === 'new-to-nietzsche' ? 'New to Nietzsche' : 'Further study'}</p>
                  <h3>{work ? <a href={`/library/works/${work.slug}/`}>{work.title}</a> : item.title}</h3>
                  <p>{item.reason}</p>
                  {item.proposed && <span className="philosopher-profile__proposed">Proposed addition to the Library</span>}
                </li>;
              })}</ul>
            </section>
          )}
          {entry.relationships && entry.relationships.length > 0 && (
            <section className="philosopher-profile__section philosopher-profile__relationships" id="profile-relationships">
              <p className="eyebrow">Documented intellectual relationships</p><h2>In conversation with others.</h2>
              <ul>{entry.relationships.map((relation, index) => {
                const target = libraryEntries.find((candidate) => candidate.kind === relation.targetKind && candidate.slug === relation.targetSlug);
                const relationLabel = relation.type.replaceAll('-', ' ');
                return <li key={`${relation.targetKind}:${relation.targetSlug}:${index}`}>
                  <p className="eyebrow">{relationLabel}</p>
                  <h3>{target ? <a href={relation.targetKind === 'philosopher' ? `/philosophers/${target.slug}/` : relation.targetKind === 'idea' ? `/ideas/${target.slug}/` : `/library/works/${target.slug}/`}>{relation.targetTitle}</a> : relation.targetTitle}</h3>
                  <p>{relation.note}</p>
                  {relation.citations.map((citation) => {
                    const sourceIndex = entry.sources.findIndex((source) => source.id === citation.sourceId);
                    if (sourceIndex < 0) return null;
                      const locator = citation.locator ? formatCitationLocator(citation.locator) : '';
                      return <a className="profile-citation" key={citation.sourceId + citation.locator} href={`#profile-source-${citation.sourceId}`} aria-label={`Source ${sourceIndex + 1}`}>[{sourceIndex + 1}{locator ? `, ${locator}` : ''}]</a>;
                  })}
                </li>;
              })}</ul>
            </section>
          )}
          {entry.sources.length > 0 && (
            <section className="philosopher-profile__section philosopher-profile__sources" id="profile-sources">
              <p className="eyebrow">Sources and further reading</p>
              <h2>Sources and further reading.</h2>
              <ul>
                {entry.sources.map((source, index) => (
                  <li id={source.id ? `profile-source-${source.id}` : undefined} key={source.href}>
                    <a href={source.href} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">[{index + 1}] </span>{source.label}</a>
                    {source.bibliography && <span>{source.bibliography}</span>}
                  </li>
                ))}
              </ul>
              <a className="text-link" href="/about/#sources-methodology">Sources and methodology at Aporia <span aria-hidden="true">↗</span></a>
            </section>
          )}
        </div>
      </article>

      {works.length > 0 && (
        <section className="philosopher-profile__related" aria-labelledby="profile-works-title">
          <p className="eyebrow">From the reading room</p>
          <h2 id="profile-works-title">Explore the original works.</h2>
          <ul className="work-directory__grid philosopher-profile__works">
            {works.map((work) => <WorkCard key={work.slug} entry={work} view="grid" />)}
          </ul>
          {canViewAllWorks && (
            <a className="philosopher-profile__view-all text-link" href={'/library/?author=' + encodeURIComponent(entry.title)}>
              View all works by {entry.title} <span aria-hidden="true">↗</span>
            </a>
          )}
        </section>
      )}

      {discoveredIdeas.length > 0 && (
        <section className="philosopher-profile__related" aria-labelledby="profile-discovery-title">
          <p className="eyebrow">Paths of inquiry</p>
          <h2 id="profile-discovery-title">Further discovery.</h2>
          <p className="philosopher-profile__discovery-note">Other ideas in the library that mention {entry.title}.</p>
          <ul className="idea-directory__grid philosopher-profile__ideas">
            {discoveredIdeas.map((idea) => <IdeaCard key={idea.slug} entry={idea} />)}
          </ul>
        </section>
      )}
    </div>
  );
}

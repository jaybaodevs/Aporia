import { useEffect, useMemo, useRef, useState } from 'react';
import EntryArtwork from './entry-artwork';
import { IdeaCard } from './idea-directory';
import { WorkCard } from './work-directory';
import { collectionHref, libraryEntries, type IdeaEntry, type PhilosopherEntry, type WorkEntry } from '../content/library';
import { formatCitationLocator } from '../content/citation-presentation.mjs';
import { ArticleContents, buildReadingOutline, EditorialSectionHeading, CitationParagraphs as Paragraphs, useReadingProgress as useProfileProgress, type ReadingOutlineSection } from './editorial-reading';

type ProfileSection = ReadingOutlineSection;

export default function PhilosopherProfile({ entry }: { entry: PhilosopherEntry }) {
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
  const appendedOutline = useMemo(() => [
    ...(entry.timeline?.length ? [{ id: 'profile-timeline', heading: 'A life in time', key: 'timeline' }] : []),
    ...(entry.readingGuide?.length ? [{ id: 'profile-reading-guide', heading: 'A reading guide', key: 'reading-guide' }] : []),
    ...(entry.relationships?.length ? [{ id: 'profile-relationships', heading: 'Intellectual relationships', key: 'relationships' }] : []),
    ...(entry.sources.length ? [{ id: 'profile-sources', heading: 'Sources and further reading', key: 'sources' }] : []),
    ...(works.length ? [{ id: 'profile-works', heading: 'Explore the original works', key: 'works' }] : []),
    ...(discoveredIdeas.length ? [{ id: 'profile-discovery', heading: 'Further discovery', key: 'discovery' }] : []),
  ], [entry.timeline, entry.readingGuide, entry.relationships, entry.sources.length, works.length, discoveredIdeas.length]);
  const sections = useMemo<ProfileSection[]>(
    () => buildReadingOutline(entry.sections, 'profile', appendedOutline),
    [entry.sections, appendedOutline],
  );
  const proseRef = useRef<HTMLDivElement>(null);
  const progress = useProfileProgress(proseRef);
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    setActiveId(sections[0]?.id ?? '');
    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((target): target is HTMLElement => target !== null);
    if (typeof window.IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((item) => item.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]?.target.id) setActiveId(visible[0].target.id);
    }, { rootMargin: '-88px 0px -68% 0px', threshold: 0 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="reading-page page-frame philosopher-profile">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><a href="/">Home</a></li>
          <li><a href={collectionHref('philosopher')}>Philosophers</a></li>
          <li aria-current="page">{entry.title}</li>
        </ol>
      </nav>

      <header className="philosopher-profile__hero" id="profile-introduction" data-scroll-reveal>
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
        <ArticleContents sections={sections} articleTitle={entry.title} introHref="#profile-introduction" activeId={activeId} progress={progress} onSelect={setActiveId} />
        <div className="philosopher-profile__prose" ref={proseRef}>
          {entry.sections.map((section, sectionIndex) => {
            const profileSection = sections.find((candidate) => candidate.key === `section-${sectionIndex}`)!;
            return (
              <section className="philosopher-profile__section" id={profileSection.id} key={profileSection.id} data-scroll-reveal>
                <EditorialSectionHeading title={section.heading} sectionNumber={profileSection.sectionNumber} />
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
            <section className="philosopher-profile__section philosopher-profile__timeline" id="profile-timeline" data-scroll-reveal>
              <EditorialSectionHeading label="A life in time" title="A life in time." sectionNumber={sections.find((item) => item.id === 'profile-timeline')?.sectionNumber} />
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
            <section className="philosopher-profile__section philosopher-profile__reading-guide" id="profile-reading-guide" data-scroll-reveal>
              <EditorialSectionHeading label="A considered route into the texts" title="A reading guide." sectionNumber={sections.find((item) => item.id === 'profile-reading-guide')?.sectionNumber} />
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
            <section className="philosopher-profile__section philosopher-profile__relationships" id="profile-relationships" data-scroll-reveal>
              <EditorialSectionHeading label="Documented intellectual relationships" title="In conversation with others." sectionNumber={sections.find((item) => item.id === 'profile-relationships')?.sectionNumber} />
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
            <section className="philosopher-profile__section philosopher-profile__sources" id="profile-sources" data-scroll-reveal>
              <EditorialSectionHeading label="Sources and further reading" title="Sources and further reading." sectionNumber={sections.find((item) => item.id === 'profile-sources')?.sectionNumber} />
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
        <section className="philosopher-profile__related" id="profile-works" aria-labelledby="profile-works-title" data-scroll-reveal>
          <p className="eyebrow">From the reading room</p>
          <h2 id="profile-works-title">Explore the original works.</h2>
          <ul className="work-directory__grid related-content-grid philosopher-profile__works" data-scroll-reveal-group>
            {works.map((work) => <WorkCard key={work.slug} entry={work} view="grid" variant="related" />)}
          </ul>
          {canViewAllWorks && (
            <a className="philosopher-profile__view-all text-link" href={'/library/?author=' + encodeURIComponent(entry.title)}>
              View all works by {entry.title} <span aria-hidden="true">↗</span>
            </a>
          )}
        </section>
      )}

      {discoveredIdeas.length > 0 && (
        <section className="philosopher-profile__related" id="profile-discovery" aria-labelledby="profile-discovery-title" data-scroll-reveal>
          <p className="eyebrow">Paths of inquiry</p>
          <h2 id="profile-discovery-title">Further discovery.</h2>
          <p className="philosopher-profile__discovery-note">Other ideas in the library that mention {entry.title}.</p>
          <ul className="idea-directory__grid related-content-grid philosopher-profile__ideas" data-scroll-reveal-group>
            {discoveredIdeas.map((idea) => <IdeaCard key={idea.slug} entry={idea} variant="related" relationshipLabel="Connection to this philosopher" />)}
          </ul>
        </section>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import EntryArtwork from './entry-artwork';
import { IdeaCard } from './idea-directory';
import { WorkCard } from './work-directory';
import { PhilosopherCard } from './philosopher-directory';
import {
  buildReadingOutline,
  ArticleContents,
  CitationParagraphs,
  EditorialSectionHeading,
  useReadingProgress,
} from './editorial-reading';
import {
  collectionHref,
  libraryEntries,
  type IdeaEntry,
  type IdeaRelationship,
  type WorkEntry,
} from '../content/library';
import { formatCitationLocator } from '../content/citation-presentation.mjs';

function CitationLinks({ citations, entry }: { citations: IdeaRelationship['citations']; entry: IdeaEntry }) {
  return <>{citations.map((citation, index) => {
    const sourceIndex = entry.sources.findIndex((source) => source.id === citation.sourceId);
    if (sourceIndex < 0) return null;
    const locator = citation.locator ? formatCitationLocator(citation.locator) : '';
    return <sup className="profile-inline-citation" key={citation.sourceId + ':' + citation.locator + ':' + index}>
      <a href={'#idea-source-' + citation.sourceId} aria-label={'Source ' + (sourceIndex + 1) + (locator ? ': ' + locator : '')}>
        [{sourceIndex + 1}{locator ? ', ' + locator : ''}]
      </a>
    </sup>;
  })}</>;
}

export default function IdeaProfile({ entry }: { entry: IdeaEntry }) {
  const resolvedRelationships = useMemo(() => (entry.relationships ?? []).flatMap((relation) => {
    const target = libraryEntries.find((candidate) => candidate.kind === relation.targetKind && candidate.slug === relation.targetSlug);
    return target ? [{ relation, target }] : [];
  }), [entry.relationships]);
  const philosopherRelations = resolvedRelationships.filter(({ target }) => target.kind === 'philosopher').slice(0, 4);
  const ideaRelations = resolvedRelationships.filter(({ target }) => target.kind === 'idea').slice(0, 6);
  const workRelations = resolvedRelationships.filter(({ target }) => target.kind === 'work');
  const recommendations = (entry.recommendedReading ?? []).flatMap((recommendation) => {
    const target = libraryEntries.find((candidate): candidate is WorkEntry => candidate.kind === 'work' && candidate.slug === recommendation.workSlug);
    return target ? [{ target, note: recommendation.note }] : [];
  });
  const readingWorks = [...recommendations];
  for (const { relation, target } of workRelations) {
    if (target.kind === 'work' && !readingWorks.some(({ target: work }) => work.slug === target.slug)) {
      readingWorks.push({ target, note: relation.note });
    }
  }
  const appendedOutline = useMemo(() => [
    ...(entry.distinctions?.length ? [{ id: 'idea-distinctions', heading: 'Forms and distinctions', key: 'distinctions' }] : []),
    ...(entry.debates?.length ? [{ id: 'idea-debates', heading: 'Arguments and objections', key: 'debates' }] : []),
    ...(entry.editorialNotes?.length ? [{ id: 'idea-editorial-notes', heading: 'Editorial notes', key: 'editorial-notes' }] : []),
    ...(philosopherRelations.length ? [{ id: 'idea-relationships', heading: 'Thinkers in conversation', key: 'relationships' }] : []),
    ...(readingWorks.length ? [{ id: 'idea-reading', heading: 'Return to the original works', key: 'reading' }] : []),
    ...(entry.sources.length ? [{ id: 'idea-sources', heading: 'Sources and further reading', key: 'sources' }] : []),
    ...(ideaRelations.length ? [{ id: 'idea-related', heading: 'Connected ideas', key: 'related' }] : []),
  ], [entry.distinctions?.length, entry.debates?.length, entry.editorialNotes?.length, entry.sources.length, readingWorks.length, philosopherRelations.length, ideaRelations.length]);
  const sections = useMemo(
    () => buildReadingOutline(entry.sections, 'idea', appendedOutline),
    [entry.sections, appendedOutline],
  );
  const proseRef = useRef<HTMLDivElement>(null);
  const progress = useReadingProgress(proseRef);
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    setActiveId(sections[0]?.id ?? '');
    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((target): target is HTMLElement => target !== null);
    if (typeof window.IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver((items) => {
      const visible = items.filter((item) => item.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]?.target.id) setActiveId(visible[0].target.id);
    }, { rootMargin: '-88px 0px -68% 0px', threshold: 0 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [sections]);

  const wordCount = entry.sections.reduce(
    (total, section) => total + section.paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length,
    0,
  );
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 210));

  return (
    <div className="reading-page page-frame philosopher-profile idea-profile">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><a href="/">Home</a></li>
          <li><a href={collectionHref('idea')}>Ideas</a></li>
          <li aria-current="page">{entry.title}</li>
        </ol>
      </nav>

      <header className="idea-profile__hero" id="idea-introduction" data-scroll-reveal>
        <div className="idea-profile__introduction">
          <p className="eyebrow">{entry.category ? 'The ideas / ' + entry.category : 'The ideas'}</p>
          <h1>{entry.title}</h1>
          {entry.subtitle && <p className="idea-profile__subtitle">{entry.subtitle}</p>}
          <p className="idea-profile__summary">{entry.summary}</p>
          {entry.alternativeTerms && entry.alternativeTerms.length > 0 && (
            <p className="idea-profile__terms"><span>Also known as</span> {entry.alternativeTerms.join(' · ')}</p>
          )}
          {entry.inquiryAreas && entry.inquiryAreas.length > 0 && (
            <dl className="idea-profile__metadata">
              <div><dt>Areas of inquiry</dt><dd>{entry.inquiryAreas.join(' · ')}</dd></div>
              <div><dt>Reading time</dt><dd>{readingMinutes} min</dd></div>
            </dl>
          )}
          <a className="text-link idea-profile__explore" href="#idea-article">Explore the concept <span aria-hidden="true">↓</span></a>
        </div>
        <div className="idea-profile__artwork">
          <EntryArtwork artwork={entry.artwork} placement="profile" />
        </div>
      </header>

      {entry.centralQuestion && (
        <aside className="idea-profile__question" aria-labelledby="idea-question-label" data-scroll-reveal>
          <p className="eyebrow" id="idea-question-label">The central question</p>
          <p>{entry.centralQuestion}</p>
        </aside>
      )}

      <article className="philosopher-profile__article idea-profile__article" id="idea-article" aria-label={entry.title + ': philosophical overview and sources'}>
        <ArticleContents sections={sections} articleTitle={entry.title} introHref="#idea-introduction" activeId={activeId} progress={progress} onSelect={setActiveId} />
        <div className="philosopher-profile__prose idea-profile__prose" ref={proseRef}>
          {entry.sections.map((section, index) => {
            const outline = sections.find((candidate) => candidate.key === 'section-' + index)!;
            return <section className="philosopher-profile__section idea-profile__section" id={outline.id} key={outline.id} data-scroll-reveal>
              <EditorialSectionHeading title={section.heading} sectionNumber={outline.sectionNumber} />
              <CitationParagraphs
                paragraphs={section.paragraphs}
                paragraphCitations={section.paragraphCitations}
                sources={entry.sources}
                sourcePrefix="idea-source-"
              />
            </section>;
          })}

          {entry.distinctions && entry.distinctions.length > 0 && (
            <section className="philosopher-profile__section idea-profile__section idea-profile__distinctions" id="idea-distinctions" data-scroll-reveal>
              <EditorialSectionHeading label="Forms, branches, and interpretations" title="Distinctions worth keeping." sectionNumber={sections.find((item) => item.id === 'idea-distinctions')?.sectionNumber} />
              <ol>{entry.distinctions.map((item, index) => <li key={item.label + item.title}>
                <span className="idea-profile__number">{item.label || String(index + 1).padStart(2, '0')}</span>
                <div><h3>{item.title}</h3><p>{item.explanation}<CitationLinks citations={item.citations} entry={entry} /></p></div>
              </li>)}</ol>
            </section>
          )}

          {entry.debates && entry.debates.length > 0 && (
            <section className="philosopher-profile__section idea-profile__section idea-profile__debates" id="idea-debates" data-scroll-reveal>
              <EditorialSectionHeading label="Arguments and objections" title="Where the disagreement lies." sectionNumber={sections.find((item) => item.id === 'idea-debates')?.sectionNumber} />
              {entry.debates.map((debate) => <article className="idea-profile__debate" key={debate.title}>
                <h3>{debate.title}</h3>
                <dl>
                  <div><dt>Position</dt><dd>{debate.position}</dd></div>
                  <div><dt>Objection</dt><dd>{debate.objection}</dd></div>
                  <div><dt>Response</dt><dd>{debate.response}</dd></div>
                  <div><dt>Question still open</dt><dd>{debate.openQuestion}<CitationLinks citations={debate.citations} entry={entry} /></dd></div>
                </dl>
              </article>)}
            </section>
          )}

          {entry.editorialNotes && entry.editorialNotes.length > 0 && (
            <section className="philosopher-profile__section idea-profile__section idea-profile__notes" id="idea-editorial-notes" data-scroll-reveal>
              <EditorialSectionHeading label="A note for the reader" title="Editorial notes." sectionNumber={sections.find((item) => item.id === 'idea-editorial-notes')?.sectionNumber} />
              {entry.editorialNotes.map((note) => <aside className="idea-profile__note" key={note.label}>
                <h2>{note.label}</h2><p>{note.text}<CitationLinks citations={note.citations} entry={entry} /></p>
              </aside>)}
            </section>
          )}

          {philosopherRelations.length > 0 && (
            <section className="philosopher-profile__section idea-profile__section idea-profile__relationships" id="idea-relationships" data-scroll-reveal>
              <EditorialSectionHeading label="Documented intellectual relationships" title="Thinkers in conversation." sectionNumber={sections.find((item) => item.id === 'idea-relationships')?.sectionNumber} />
              {philosopherRelations.length > 0 && <ul className="philosopher-directory__grid related-content-grid idea-profile__philosophers" data-scroll-reveal-group>
                {philosopherRelations.map(({ relation, target }) => target.kind === 'philosopher' && (
                  <PhilosopherCard key={target.slug} entry={target} variant="related" relationshipNote={relation.note} />
                ))}
              </ul>}
            </section>
          )}

          {readingWorks.length > 0 && (
            <section className="philosopher-profile__section idea-profile__section idea-profile__reading" id="idea-reading" data-scroll-reveal>
              <EditorialSectionHeading label="From the reading room" title="Return to the original works." sectionNumber={sections.find((item) => item.id === 'idea-reading')?.sectionNumber} />
              <ul className="work-directory__grid related-content-grid idea-profile__works" data-scroll-reveal-group>
                {readingWorks.slice(0, 6).map(({ target, note }) => <WorkCard key={target.slug} entry={target} view="grid" variant="related" relationshipNote={note} />)}
              </ul>
            </section>
          )}

          {entry.sources.length > 0 && (
            <section className="philosopher-profile__section idea-profile__section idea-profile__sources" id="idea-sources" data-scroll-reveal>
              <EditorialSectionHeading label="Bibliography" title="Sources and further reading." sectionNumber={sections.find((item) => item.id === 'idea-sources')?.sectionNumber} />
              <ol>{entry.sources.map((source, index) => <li id={source.id ? 'idea-source-' + source.id : undefined} key={source.href}>
                <a href={source.href} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">[{index + 1}] </span>{source.label}</a>
                {source.bibliography && <span>{source.bibliography}</span>}
              </li>)}</ol>
              <a className="text-link" href="/about/#sources-methodology">Sources and methodology at Aporia <span aria-hidden="true">↗</span></a>
            </section>
          )}
        </div>
      </article>

      {ideaRelations.length > 0 && (
        <section className="philosopher-profile__related" id="idea-related" aria-labelledby="idea-related-title" data-scroll-reveal>
          <p className="eyebrow">Connected ideas</p>
          <h2 id="idea-related-title">Ideas do not exist in isolation.</h2>
          <ul className="idea-directory__grid related-content-grid philosopher-profile__ideas idea-profile__related-ideas" data-scroll-reveal-group>
            {ideaRelations.map(({ relation, target }) => target.kind === 'idea' && (
              <IdeaCard key={target.slug} entry={target} relationshipNote={relation.note} relationshipLabel="Connection to this idea" />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

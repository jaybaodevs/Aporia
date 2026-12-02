import { useEffect, useMemo, useRef, useState } from 'react';
import EntryArtwork from './entry-artwork';
import { IdeaCard } from './idea-directory';
import { WorkCard } from './work-directory';
import { PhilosopherCard } from './philosopher-directory';
import {
  ArticleContents,
  buildReadingOutline,
  CitationParagraphs,
  EditorialSectionHeading,
  useReadingProgress,
} from './editorial-reading';
import {
  collectionHref,
  entryHref,
  libraryEntries,
  type EntrySource,
  type IdeaEntry,
  type PhilosopherEntry,
  type WorkEntry,
} from '../content/library';
import { workArticleWordMetrics } from '../content/work-editorial';
import { formatCitationLocator } from '../content/citation-presentation.mjs';

function sourceRecords(entry: WorkEntry): EntrySource[] {
  return entry.sources.map((source, index) => ({ ...source, id: source.id ?? 'work-source-' + (index + 1) }));
}

function normalizeAuthorName(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function authorNameParts(value: string) {
  return value
    .replace(/^\s*(?:traditionally\s+)?attributed\s+to\s+/i, '')
    .replace(/^\s*traditionally\s+associated\s+with\s+/i, '')
    .split(/\s+(?:and|&)\s+|,\s*/i)
    .map(normalizeAuthorName)
    .filter(Boolean);
}

function authorProfilesFor(entry: WorkEntry): PhilosopherEntry[] {
  if (/^\s*(?:multiple|early\b.*\btradition|anonymous|unknown|various)\b/i.test(entry.author)) return [];
  const names = authorNameParts(entry.author);
  return libraryEntries
    .filter((candidate): candidate is PhilosopherEntry => candidate.kind === 'philosopher' && names.includes(normalizeAuthorName(candidate.title)))
    .sort((a, b) => a.title.localeCompare(b.title, 'en'));
}

function InlineCitations({ citations, sources }: {
  citations: Array<{ sourceId: string; locator?: string }>;
  sources: EntrySource[];
}) {
  return <>{citations.map((citation, index) => {
    const sourceIndex = sources.findIndex((source) => source.id === citation.sourceId);
    if (sourceIndex < 0) return null;
    const locator = citation.locator ? formatCitationLocator(citation.locator) : '';
    return <sup className="profile-inline-citation" key={citation.sourceId + ':' + index}>
      <a href={'#work-source-' + citation.sourceId} aria-label={'Source ' + (sourceIndex + 1) + (locator ? ': ' + locator : '')}>
        [{sourceIndex + 1}{locator ? ', ' + locator : ''}]
      </a>
    </sup>;
  })}</>;
}

export default function WorkProfile({ entry }: { entry: WorkEntry }) {
  const sources = useMemo(() => sourceRecords(entry), [entry.sources]);
  const resolvedRelations = useMemo(() => (entry.relatedEntries ?? []).flatMap((relation) => {
    const target = libraryEntries.find((candidate) => candidate.kind === relation.targetKind && candidate.slug === relation.targetSlug);
    return target ? [{ relation, target }] : [];
  }), [entry.relatedEntries]);
  const relatedIdeas = resolvedRelations.filter(({ target }) => target.kind === 'idea').slice(0, 6);
  const relatedWorks = resolvedRelations.filter(({ target }) => target.kind === 'work').slice(0, 6);
  const authorProfiles = useMemo(() => authorProfilesFor(entry), [entry.author]);
  const authorSlugs = new Set(authorProfiles.map((authorProfile) => authorProfile.slug));
  const relatedPhilosophers = resolvedRelations.filter(({ target }) => target.kind === 'philosopher' && !authorSlugs.has(target.slug)).slice(0, 4);
  const exactSingleAuthor = authorProfiles.length === 1 && normalizeAuthorName(entry.author) === normalizeAuthorName(authorProfiles[0].title);
  const author = exactSingleAuthor ? authorProfiles[0] : undefined;
  const collectiveAttribution = /^\s*(?:multiple|early\b.*\btradition|anonymous|unknown|various)\b/i.test(entry.author);
  const qualifiedAttribution = /attribut|tradition|anonymous|disputed|uncertain/i.test(entry.author + ' ' + (entry.attribution ?? ''));
  const authorHeading = collectiveAttribution || qualifiedAttribution || authorProfiles.length === 0
    ? 'Authorship and attribution.'
    : authorNameParts(entry.author).length > 1 ? 'Meet the authors.' : 'Meet the author.';
  const appendedOutline = useMemo(() => [
    ...(entry.structure?.length ? [{ id: 'work-structure', heading: 'The work’s structure', key: 'structure' }] : []),
    ...(entry.readerCompanion ? [{ id: 'work-reader-companion', heading: 'A reader’s companion', key: 'companion' }] : []),
    { id: 'work-authors', heading: 'Behind the work', key: 'authors' },
    ...(relatedPhilosophers.length ? [{ id: 'work-related-philosophers', heading: 'Thinkers in conversation', key: 'related-philosophers' }] : []),
    ...(relatedIdeas.length ? [{ id: 'work-related-ideas', heading: 'Ideas in the text', key: 'related-ideas' }] : []),
    ...(relatedWorks.length ? [{ id: 'work-related-works', heading: 'Further reading', key: 'related-works' }] : []),
    ...(sources.length ? [{ id: 'work-sources', heading: 'Sources and editions', key: 'sources' }] : []),
  ], [entry.structure?.length, entry.readerCompanion, relatedPhilosophers.length, relatedIdeas.length, relatedWorks.length, sources.length]);
  const outline = useMemo(() => buildReadingOutline(entry.sections, 'work', appendedOutline), [entry.sections, appendedOutline]);
  const proseRef = useRef<HTMLDivElement>(null);
  const progress = useReadingProgress(proseRef);
  const [activeId, setActiveId] = useState(outline[0]?.id ?? '');
  const wordMetrics = workArticleWordMetrics(entry);
  const readingMinutes = wordMetrics.readingMinutes;

  useEffect(() => {
    setActiveId(outline[0]?.id ?? '');
    const targets = outline.map((section) => document.getElementById(section.id)).filter((target): target is HTMLElement => target !== null);
    if (typeof window.IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver((items) => {
      const visible = items.filter((item) => item.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]?.target.id) setActiveId(visible[0].target.id);
    }, { rootMargin: '-88px 0px -68% 0px', threshold: 0 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [outline]);

  return (
    <div className="reading-page page-frame philosopher-profile work-profile">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><a href="/">Home</a></li>
          <li><a href={collectionHref('work')}>The Library</a></li>
          <li aria-current="page">{entry.title}</li>
        </ol>
      </nav>

      <header className="work-profile__hero" id="work-introduction" data-scroll-reveal>
        <div className="work-profile__artwork"><EntryArtwork artwork={entry.artwork} placement="profile" /></div>
        <div className="work-profile__introduction">
          <p className="eyebrow">{entry.editorialClassification ?? 'A philosophical work'}</p>
          <h1>{entry.title}</h1>
          <p className="work-profile__original-title" lang="und">{entry.originalTitle}</p>
          <p className="work-profile__author">
            {author ? <a href={entryHref(author)}>{entry.author}</a> : entry.author}
            {entry.attribution && <span>{entry.attribution}</span>}
          </p>
          <p className="work-profile__summary">{entry.summary}</p>
          <dl className="work-profile__metadata">
            <div><dt>Composition</dt><dd>{entry.compositionDate}</dd></div>
            <div><dt>Translation</dt><dd>{entry.translator}</dd></div>
            <div><dt>Editorial reading time</dt><dd>{readingMinutes} min <span>({wordMetrics.substantiveWordCount.toLocaleString()} substantive words{wordMetrics.excludedQuotationWordCount > 0 ? `; ${wordMetrics.rawWordCount.toLocaleString()} raw, ${wordMetrics.excludedQuotationWordCount} quoted words excluded` : ''})</span></dd></div>
          </dl>
          <div className="work-profile__actions">
            <a className="button-link" href={entry.readingHref} target="_blank" rel="noopener noreferrer">{entry.readingLabel}</a>
            <a className="text-link" href="#work-reader-guide">Read Aporia’s guide <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </header>

      <aside className="work-profile__edition" aria-label="Edition note" data-scroll-reveal>
        <p className="eyebrow">About this edition</p>
        <p>{entry.editionNote ?? entry.rightsNote}</p>
        <p className="work-profile__rights">{entry.rightsNote}</p>
      </aside>

      <article id="work-reader-guide" className="philosopher-profile__article work-profile__article" aria-label={entry.title + ': reading guide and analysis'}>
        <ArticleContents sections={outline} articleTitle={entry.title} introHref="#work-introduction" activeId={activeId} progress={progress} onSelect={setActiveId} />
        <div className="philosopher-profile__prose work-profile__prose" ref={proseRef}>
          {entry.sections.map((section, sectionIndex) => {
            const sectionOutline = outline.find((candidate) => candidate.key === 'section-' + sectionIndex)!;
            return <section className="philosopher-profile__section work-profile__section" id={sectionOutline.id} key={sectionOutline.id} data-scroll-reveal>
              <EditorialSectionHeading title={section.heading} sectionNumber={sectionOutline.sectionNumber} />
              <CitationParagraphs paragraphs={section.paragraphs} paragraphCitations={section.paragraphCitations} sources={sources} sourcePrefix="work-source-" />
              {section.subsections?.map((subsection, subsectionIndex) => {
                const subsectionOutline = outline.find((candidate) => candidate.key === 'section-' + sectionIndex + '-subsection-' + subsectionIndex)!;
                return <section className="work-profile__subsection" id={subsectionOutline.id} key={subsectionOutline.id}>
                  <h3>{subsection.heading}</h3>
                  <CitationParagraphs paragraphs={subsection.paragraphs} paragraphCitations={subsection.paragraphCitations} sources={sources} sourcePrefix="work-source-" />
                </section>;
              })}
            </section>;
          })}

          {entry.structure && entry.structure.length > 0 && <section className="philosopher-profile__section work-profile__section" id="work-structure" data-scroll-reveal>
            <EditorialSectionHeading label="Reading map" title="The work’s structure." sectionNumber={outline.find((item) => item.id === 'work-structure')?.sectionNumber} />
            <ol className="work-profile__structure">{entry.structure.map((part) => <li key={part.label}>
              <h3>{part.label}</h3><p>{part.description}<InlineCitations citations={part.citations} sources={sources} /></p>
            </li>)}</ol>
          </section>}

          {entry.readerCompanion && <section className="philosopher-profile__section work-profile__section" id="work-reader-companion" data-scroll-reveal>
            <EditorialSectionHeading label="Reader’s companion" title="How to read this work." sectionNumber={outline.find((item) => item.id === 'work-reader-companion')?.sectionNumber} />
            <p>{entry.readerCompanion.approach}</p>
            <div className="work-profile__guideposts"><h3>Guideposts</h3><ol>{entry.readerCompanion.guideposts.map((item) => <li key={item.label}>
              <h4>{item.label}</h4><p>{item.explanation}<InlineCitations citations={item.citations} sources={sources} /></p>
            </li>)}</ol></div>
            <div className="work-profile__questions"><h3>Questions to carry with you</h3><ol>{entry.readerCompanion.questions.map((item) => <li key={item.question}>
              <h4>{item.question}</h4><p>{item.whyItMatters}<InlineCitations citations={item.citations} sources={sources} /></p>
            </li>)}</ol></div>
          </section>}

          <section className="philosopher-profile__section work-profile__section work-profile__authors" id="work-authors" data-scroll-reveal>
            <EditorialSectionHeading label="Behind the work" title={authorHeading} sectionNumber={outline.find((item) => item.id === 'work-authors')?.sectionNumber} />
            {authorProfiles.length > 0 ? (
              <ul className="related-content-grid work-profile__author-list" data-scroll-reveal-group>
                {authorProfiles.map((authorProfile) => {
                  const authorRelationship = resolvedRelations.find(({ target }) => target.kind === 'philosopher' && target.slug === authorProfile.slug);
                  return <PhilosopherCard
                    key={authorProfile.slug}
                    entry={authorProfile}
                    variant="author"
                    relationshipNote={authorRelationship?.relation.note}
                  />;
                })}
              </ul>
            ) : (
              <div className="work-profile__attribution" data-author-attribution>
                <p className="eyebrow">Attribution</p>
                <h3>{entry.author}</h3>
                {entry.attribution && <p>{entry.attribution}</p>}
              </div>
            )}
            {authorProfiles.length > 0 && !exactSingleAuthor && <p className="work-profile__author-credit">{entry.author}</p>}
            {authorProfiles.length > 0 && entry.attribution && (
              <div className="work-profile__attribution-note">
                <p className="eyebrow">Attribution</p>
                <p>{entry.attribution}</p>
              </div>
            )}
          </section>

          {relatedPhilosophers.length > 0 && <section className="philosopher-profile__section work-profile__section" id="work-related-philosophers" data-scroll-reveal>
            <EditorialSectionHeading label="Documented connections" title="Thinkers in conversation." sectionNumber={outline.find((item) => item.id === 'work-related-philosophers')?.sectionNumber} />
            <ul className="philosopher-directory__grid related-content-grid work-profile__related-philosophers" data-scroll-reveal-group>{relatedPhilosophers.map(({ relation, target }) => target.kind === 'philosopher' && <PhilosopherCard key={target.slug} entry={target} variant="related" relationshipNote={relation.note} />)}</ul>
          </section>}

          {relatedIdeas.length > 0 && <section className="philosopher-profile__section work-profile__section" id="work-related-ideas" data-scroll-reveal>
            <EditorialSectionHeading label="Concepts to follow" title="Ideas in the text." sectionNumber={outline.find((item) => item.id === 'work-related-ideas')?.sectionNumber} />
            <ul className="idea-directory__grid related-content-grid work-profile__related-grid" data-scroll-reveal-group>{relatedIdeas.map(({ relation, target }) => target.kind === 'idea' && <IdeaCard key={target.slug} entry={target as IdeaEntry} relationshipNote={relation.note} relationshipLabel="Connection to this work" />)}</ul>
          </section>}

          {relatedWorks.length > 0 && <section className="philosopher-profile__section work-profile__section" id="work-related-works" data-scroll-reveal>
            <EditorialSectionHeading label="From the reading room" title="Continue with another work." sectionNumber={outline.find((item) => item.id === 'work-related-works')?.sectionNumber} />
            <ul className="work-directory__grid related-content-grid work-profile__related-grid" data-scroll-reveal-group>{relatedWorks.map(({ relation, target }) => target.kind === 'work' && <WorkCard key={target.slug} entry={target as WorkEntry} view="grid" variant="related" relationshipNote={relation.note} />)}</ul>
          </section>}

          <section className="philosopher-profile__section work-profile__section work-profile__sources" id="work-sources" data-scroll-reveal>
            <EditorialSectionHeading label="Research record" title="Sources and editions." sectionNumber={outline.find((item) => item.id === 'work-sources')?.sectionNumber} />
            <ol>{sources.map((source, index) => <li id={'work-source-' + source.id} key={source.id}>
              <a href={source.href} target="_blank" rel="noopener noreferrer">[{index + 1}] {source.label}</a>
              {source.bibliography && <p>{source.bibliography}</p>}
            </li>)}</ol>
            <a className="text-link" href="/about/#sources-methodology">Aporia’s sources and methodology <span aria-hidden="true">↗</span></a>
          </section>
        </div>
      </article>
    </div>
  );
}

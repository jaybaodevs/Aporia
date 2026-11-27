import EntryList from '../components/entry-list';
import EntryArtwork from '../components/entry-artwork';
import {
  collectionHref,
  entryKindLabel,
  libraryEntries,
  type LibraryEntry,
} from '../content/library';

type EntryPageProps = {
  entry: LibraryEntry;
};

export default function EntryPage({ entry }: EntryPageProps) {
  const relatedEntries =
    entry.kind === 'philosopher'
      ? [
          ...libraryEntries.filter(
            (candidate) =>
              candidate.kind === 'work' &&
              (candidate.author === entry.title || candidate.attribution?.includes(entry.title)),
          ),
          ...libraryEntries.filter(
            (candidate) =>
              candidate.kind === 'idea' ||
              (candidate.kind === 'work' &&
                candidate.author !== entry.title &&
                !candidate.attribution?.includes(entry.title)),
          ),
        ]
      : entry.kind === 'idea'
        ? libraryEntries.filter((candidate) => candidate.kind === 'philosopher')
        : libraryEntries.filter(
            (candidate) =>
              candidate.kind === 'philosopher' && candidate.title === entry.author,
          );
  return (
    <div className="reading-page page-frame">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href="/">Home</a>
          </li>
          <li>
            <a href={collectionHref(entry.kind)}>{entryKindLabel(entry.kind)}s</a>
          </li>
          <li aria-current="page">{entry.title}</li>
        </ol>
      </nav>

      <article>
        <header
          className={
            'reading-header' +
            ' reading-header--illustrated'
          }
        >
          <div className="reading-header__copy">
            <h1>{entry.title}</h1>
            <p className="eyebrow">{entryKindLabel(entry.kind)}</p>
            <p className="reading-header__summary">{entry.summary}</p>

            {entry.kind === 'philosopher' && (
              <dl className="reading-metadata">
                <div>
                  <dt>Life</dt>
                  <dd>{entry.lifespan}</dd>
                </div>
              </dl>
            )}

            {entry.kind === 'work' && (
              <dl className="reading-metadata">
                <div>
                  <dt>{entry.attribution ? 'Attribution' : 'Author'}</dt>
                  <dd>{entry.attribution ?? entry.author}</dd>
                </div>
                <div>
                  <dt>Original title</dt>
                  <dd>{entry.originalTitle}</dd>
                </div>
                <div>
                  <dt>Composition</dt>
                  <dd>{entry.compositionDate}</dd>
                </div>
                <div>
                  <dt>Edition or translation</dt>
                  <dd>{entry.translator}</dd>
                </div>
              </dl>
            )}
          </div>

          <EntryArtwork artwork={entry.artwork} placement="reading" />
        </header>

        <div className="reading-content">
          {entry.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph, index) => (
                <p key={section.heading + ':' + index}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>

        {entry.kind === 'work' && (
          <aside className="reading-action" aria-labelledby="reading-action-title">
            <div>
              <h2 id="reading-action-title">Explore a reading edition</h2>
              <p className="eyebrow">External edition</p>
              <p>{entry.rightsNote}</p>
            </div>
            <a
              className="button-link"
              href={entry.readingHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              {entry.readingLabel}
            </a>
          </aside>
        )}

        <section className="source-section" aria-labelledby="source-title">
          <h2 id="source-title">Sources and further reading</h2>
          <ul>
            {entry.sources.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noopener noreferrer">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>

      {relatedEntries.length > 0 && (
        <aside className="related-section" aria-labelledby="related-title">
          <h2 id="related-title">Continue exploring</h2>
          <EntryList entries={relatedEntries.slice(0, 4)} />
        </aside>
      )}
    </div>
  );
}

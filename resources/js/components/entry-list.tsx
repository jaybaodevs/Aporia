import EntryArtwork from './entry-artwork';
import {
  entryHref,
  entryKindLabel,
  type LibraryEntry,
} from '../content/library';

type EntryListProps = {
  entries: LibraryEntry[];
  showArtwork?: boolean;
};

export default function EntryList({ entries, showArtwork = true }: EntryListProps) {
  return (
    <ul className="entry-list" data-scroll-reveal-group>
      {entries.map((entry) => (
        <li className="entry-list__item" key={entry.kind + ':' + entry.slug} data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key={entry.kind + ':' + entry.slug}>
          <article
            className={
              (showArtwork ? 'entry-card entry-card--illustrated' : 'entry-card') +
              (entry.kind === 'work' ? ' entry-card--work' : '')
            }
          >
            {showArtwork && <EntryArtwork artwork={entry.artwork} />}
            <h2>
              <a className={entry.kind === 'work' ? 'entry-card__work-primary' : undefined} href={entryHref(entry)}>{entry.title}</a>
            </h2>
            <p className="eyebrow">{entryKindLabel(entry.kind)}</p>
            <p className="entry-card__summary">{entry.summary}</p>
            {entry.kind === 'philosopher' && (
              <p className="entry-card__detail">{entry.lifespan}</p>
            )}
            {entry.kind === 'work' && (
              <p className="entry-card__detail">
                {entry.author} <span aria-hidden="true">·</span> {entry.compositionDate}
              </p>
            )}
          </article>
        </li>
      ))}
    </ul>
  );
}

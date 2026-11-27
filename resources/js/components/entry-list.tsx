import {
  entryHref,
  entryKindLabel,
  type LibraryEntry,
} from '../content/library';

type EntryListProps = {
  entries: LibraryEntry[];
};

export default function EntryList({ entries }: EntryListProps) {
  return (
    <ul className="entry-list">
      {entries.map((entry) => (
        <li className="entry-list__item" key={entry.kind + ':' + entry.slug}>
          <article className="entry-card">
            <h2>
              <a href={entryHref(entry)}>{entry.title}</a>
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

import EntryList from '../components/entry-list';
import {
  entriesOfKind,
  type EntryKind,
} from '../content/library';

type CollectionPageProps = {
  kind: EntryKind;
  title: string;
  introduction: string;
};

export default function CollectionPage({
  kind,
  title,
  introduction,
}: CollectionPageProps) {
  const entries = entriesOfKind(kind);

  return (
    <div className="collection-page page-frame">
      <header className="page-heading">
        <h1>{title}</h1>
        <p className="eyebrow">The library / {title}</p>
        <p className="page-heading__intro">{introduction}</p>
      </header>

      {entries.length > 0 ? (
        <EntryList entries={entries} />
      ) : (
        <p className="empty-state" role="status">
          This shelf is being prepared. Browse another part of the library.
        </p>
      )}
    </div>
  );
}

import EntryList from '../components/entry-list';
import IdeaDirectory from '../components/idea-directory';
import PhilosopherDirectory from '../components/philosopher-directory';
import WorkDirectory from '../components/work-directory';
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

  if (kind === 'philosopher') {
    return <PhilosopherDirectory entries={entries.filter((entry) => entry.kind === 'philosopher')} />;
  }
  if (kind === 'idea') {
    return <IdeaDirectory entries={entries.filter((entry) => entry.kind === 'idea')} />;
  }
  if (kind === 'work') {
    return <WorkDirectory entries={entries.filter((entry) => entry.kind === 'work')} />;
  }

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

import PhilosopherProfile from '../components/philosopher-profile';
import IdeaProfile from '../components/idea-profile';
import WorkProfile from '../components/work-profile';
import type { LibraryEntry } from '../content/library';

type EntryPageProps = {
  entry: LibraryEntry;
};

export default function EntryPage({ entry }: EntryPageProps) {
  if (entry.kind === 'philosopher') return <PhilosopherProfile entry={entry} />;
  if (entry.kind === 'idea') return <IdeaProfile entry={entry} />;
  return <WorkProfile entry={entry} />;
}

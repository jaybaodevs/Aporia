import type {
  IdeaEntry,
  PhilosopherEntry,
  WorkEntry,
  EntrySource,
} from './library';
import { gutenbergSource } from './references';
import { ideaArtwork, philosopherArtwork, workArtwork } from './artwork';

type PhilosopherInput = {
  slug: string;
  title: string;
  lifespan: string;
  summary: string;
  setting: string;
  questions: string;
  sources: EntrySource[];
};

export function makePhilosopher(input: PhilosopherInput): PhilosopherEntry {
  return {
    kind: 'philosopher',
    slug: input.slug,
    artwork: philosopherArtwork({ slug: input.slug }),
    title: input.title,
    lifespan: input.lifespan,
    summary: input.summary,
    sections: [
      { heading: 'Life and setting', paragraphs: [input.setting] },
      { heading: 'Questions in the work', paragraphs: [input.questions] },
    ],
    sources: input.sources,
  };
}

type IdeaInput = {
  slug: string;
  title: string;
  summary: string;
  context: string;
  interpretations: string;
  sources: EntrySource[];
};

export function makeIdea(input: IdeaInput): IdeaEntry {
  return {
    kind: 'idea',
    slug: input.slug,
    artwork: ideaArtwork({ slug: input.slug }),
    title: input.title,
    summary: input.summary,
    sections: [
      { heading: 'The question in view', paragraphs: [input.context] },
      { heading: 'Interpretations and limits', paragraphs: [input.interpretations] },
    ],
    sources: input.sources,
  };
}

type WorkInput = {
  slug: string;
  title: string;
  author: string;
  attribution?: string;
  originalTitle: string;
  compositionDate: string;
  translator: string;
  summary: string;
  context: string;
  editionNote: string;
  readingHref: string;
  gutenbergId: number;
  sources: EntrySource[];
};

export function makeWork(input: WorkInput): WorkEntry {
  return {
    kind: 'work',
    slug: input.slug,
    artwork: workArtwork(input.slug, input.title, input.author),
    title: input.title,
    author: input.author,
    ...(input.attribution ? { attribution: input.attribution } : {}),
    originalTitle: input.originalTitle,
    compositionDate: input.compositionDate,
    translator: input.translator,
    summary: input.summary,
    sections: [
      { heading: 'A work in context', paragraphs: [input.context] },
      { heading: 'The linked edition', paragraphs: [input.editionNote] },
    ],
    sources: [...input.sources, gutenbergSource(input.title, input.gutenbergId)],
    readingHref: input.readingHref,
    readingLabel: 'Read the linked edition at Project Gutenberg',
    rightsNote:
      'Project Gutenberg identifies this edition as public domain in the United States. ' +
      'Status can differ by jurisdiction and by translation or edition; check local law before reusing it.',
  };
}

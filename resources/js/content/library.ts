import { philosopherEntries } from './philosophers';
import { ideaEntries } from './ideas';
import { workEntries } from './works';
import { ideaArtwork, philosopherArtwork, type ConceptArtwork, type CoverArtwork, type EntryArtwork, type PortraitArtwork, workArtwork } from './artwork';

export type EntryKind = 'philosopher' | 'idea' | 'work';

export type EntrySection = {
  heading: string;
  paragraphs: string[];
};

export type EntrySource = {
  label: string;
  href: string;
};

type EntryBase = {
  slug: string;
  title: string;
  summary: string;
  sections: EntrySection[];
  sources: EntrySource[];
};

export type PhilosopherEntry = EntryBase & {
  kind: 'philosopher';
  artwork: PortraitArtwork;
  lifespan: string;
};

export type IdeaEntry = EntryBase & {
  kind: 'idea';
  artwork: ConceptArtwork;
};

export type WorkEntry = EntryBase & {
  kind: 'work';
  artwork: CoverArtwork;
  author: string;
  attribution?: string;
  originalTitle: string;
  compositionDate: string;
  translator: string;
  readingHref: string;
  readingLabel: string;
  rightsNote: string;
};

export type LibraryEntry = PhilosopherEntry | IdeaEntry | WorkEntry;

export type FeaturedQuoteContent = {
  text: string;
  speaker: string;
  work: string;
  passage: string;
  translator: string;
  context: string;
  sourceHref: string;
  artwork: EntryArtwork;
};

export type PublishedContentInjection = {
  entries: LibraryEntry[];
  featuredQuote: FeaturedQuoteContent | null;
};

const injectedPublishedContent = typeof __APORIA_PUBLISHED_CONTENT__ === 'undefined'
  ? null
  : __APORIA_PUBLISHED_CONTENT__;

const staticLibraryEntries: LibraryEntry[] = [
  {
    kind: 'philosopher',
    slug: 'friedrich-nietzsche',
    artwork: philosopherArtwork({ slug: 'friedrich-nietzsche' }),
    title: 'Friedrich Nietzsche',
    lifespan: '1844–1900',
    summary:
      'A German philosopher and cultural critic whose writing questioned inherited moral and religious values.',
    sections: [
      {
        heading: 'A life of writing',
        paragraphs: [
          'Friedrich Nietzsche was born in 1844 and became a professor of classical philology at the University of Basel at the age of twenty-four. After leaving his post in 1879, he spent the rest of his productive years writing a series of books that challenged familiar accounts of morality, religion, and culture.',
          'His books use several forms, including short aphorisms, polemic, and more continuous argument. Reading them involves attending to voice and style as well as to individual claims.',
        ],
      },
      {
        heading: 'Questions that remain open',
        paragraphs: [
          'Nietzsche examines how moral ideas arise, what psychological needs they serve, and whether inherited values support or diminish life. Scholars disagree about how his criticisms fit together and how to interpret many of his proposals.',
          'Aporia presents him as one important voice among many. His work is best read in its historical setting and alongside other philosophical traditions.',
        ],
      },
    ],
    sources: [
      {
        label: 'Stanford Encyclopedia of Philosophy: Friedrich Nietzsche',
        href: 'https://plato.stanford.edu/entries/nietzsche/',
      },
    ],
  },
  {
    kind: 'idea',
    slug: 'nihilism',
    artwork: ideaArtwork({ slug: 'nihilism' }),
    title: 'Nihilism',
    summary:
      'A family of views about value, knowledge, or meaning; its different senses should not be treated as one settled doctrine.',
    sections: [
      {
        heading: 'More than one claim',
        paragraphs: [
          'Nihilism can refer to different positions. Moral nihilism questions whether objective moral values exist; epistemological nihilism concerns whether knowledge is possible; existential nihilism concerns whether life has intrinsic meaning or value.',
          'The term has also described a nineteenth-century Russian political movement. A careful account first asks which sense of nihilism is under discussion.',
        ],
      },
      {
        heading: 'Nietzsche and the crisis of value',
        paragraphs: [
          'Nietzsche is often associated with nihilism because he examines what happens when inherited religious and moral frameworks lose their authority. His work is not simply an endorsement of nihilism: it also asks how people might respond to that crisis and whether new evaluations are possible.',
          'Interpretations of this response remain contested. The entry on Nietzsche below offers one scholarly point of departure, while the Internet Encyclopedia of Philosophy surveys several meanings of the term.',
        ],
      },
    ],
    sources: [
      {
        label: 'Internet Encyclopedia of Philosophy: Nihilism',
        href: 'https://iep.utm.edu/nihilism/',
      },
      {
        label: 'Stanford Encyclopedia of Philosophy: Friedrich Nietzsche',
        href: 'https://plato.stanford.edu/entries/nietzsche/',
      },
    ],
  },
  {
    kind: 'work',
    slug: 'thus-spoke-zarathustra',
    artwork: workArtwork('thus-spoke-zarathustra', 'Thus Spoke Zarathustra', 'Friedrich Nietzsche'),
    title: 'Thus Spoke Zarathustra',
    author: 'Friedrich Nietzsche',
    originalTitle: 'Also sprach Zarathustra',
    compositionDate: '1883–1885',
    translator: 'Thomas Common',
    summary:
      'A philosophical work by Nietzsche, published in parts between 1883 and 1885 and written in a distinctive literary voice.',
    sections: [
      {
        heading: 'Reading the work',
        paragraphs: [
          'Thus Spoke Zarathustra is among Nietzsche’s best-known mature works. Its publication followed The Gay Science and preceded Beyond Good and Evil.',
          'The book’s literary form matters to interpretation. Nietzsche’s writing often shifts voice and style, so a single passage should be read in context rather than treated as a detached slogan.',
        ],
      },
      {
        heading: 'The available edition',
        paragraphs: [
          'The linked online text is Thomas Common’s English translation, listed by Project Gutenberg as a reusable ebook under its terms. This page identifies the translation so readers can distinguish it from later editions.',
        ],
      },
    ],
    sources: [
      {
        label: 'Stanford Encyclopedia of Philosophy: Friedrich Nietzsche',
        href: 'https://plato.stanford.edu/entries/nietzsche/',
      },
      {
        label: 'Project Gutenberg: edition record for Thus Spake Zarathustra',
        href: 'https://www.gutenberg.org/ebooks/1998',
      },
    ],
    readingHref: 'https://www.gutenberg.org/ebooks/1998',
    readingLabel: 'Read the Thomas Common translation at Project Gutenberg',
    rightsNote:
      'Project Gutenberg states that its reuse terms vary by country. Public-domain status can depend on both your jurisdiction and the translation; check local law before reuse.',
  },
  {
    kind: 'philosopher',
    slug: 'confucius',
    artwork: philosopherArtwork({ slug: 'confucius' }),
    title: 'Confucius',
    lifespan: 'trad. 551–479 BCE',
    summary:
      'An early Chinese thinker whose teachings are approached through historically layered texts and interpretations.',
    sections: [
      {
        heading: 'A life seen through sources',
        paragraphs: [
          'Confucius (trad. 551–479 BCE) is associated with early Chinese discussions of ritual, ethical character, and good government. His life and thought are not preserved in a single contemporary biography; early accounts and dialogues present varied portraits.',
          'The Analects is a central source for studying the thought associated with Confucius, but its sayings and conversations circulated in different forms before the text took shape. Scholars continue to debate which materials best preserve his teachings.',
        ],
      },
      {
        heading: 'Learning to live well',
        paragraphs: [
          'The Analects portrays Confucius speaking with students about cultivating virtues and about how ritual and music can shape conduct. Ethical learning is social and practiced: people develop good judgment through relationships, habits, and ordinary responsibilities.',
          'These concerns connect personal conduct with the family and the state. Reading Confucius carefully means attending to the setting of each conversation and to later interpreters who have drawn different lessons from the texts.',
        ],
      },
    ],
    sources: [
      {
        label: 'Stanford Encyclopedia of Philosophy: Confucius',
        href: 'https://plato.stanford.edu/entries/confucius/',
      },
    ],
  },
  {
    kind: 'idea',
    slug: 'ren',
    artwork: ideaArtwork({ slug: 'ren' }),
    title: 'Ren (仁)',
    summary:
      'A virtue discussed in the Analects and often rendered as benevolence, with a meaning expressed in context.',
    sections: [
      {
        heading: 'A translation, not a complete definition',
        paragraphs: [
          'Ren is often rendered in English as benevolence. In the Analects it is one of the central virtues, and passages connect it with caring for others. “Benevolence” is a useful entry point, but the word does not have one fixed English equivalent that captures every use.',
          'Its expression depends on context. The Analects discusses caring for others, conduct toward family, and the relation between ren and ritual propriety, rather than reducing the virtue to a single rule.',
        ],
      },
      {
        heading: 'An idea developed over time',
        paragraphs: [
          'The Analects presents several ways of approaching ren. Later thinkers, including Mencius, developed further accounts of benevolent conduct and its relation to human nature. Those later arguments should not be treated as one settled definition shared by every early text.',
          'Questions remain about how concern for others grows from close relationships, how ritual shapes moral character, and how inherited social roles should be judged. These questions help explain why ren remains open to interpretation.',
        ],
      },
    ],
    sources: [
      {
        label: 'Stanford Encyclopedia of Philosophy: Confucius',
        href: 'https://plato.stanford.edu/entries/confucius/',
      },
    ],
  },
  {
    kind: 'work',
    slug: 'analects',
    artwork: workArtwork('analects', 'The Analects', 'Confucius'),
    title: 'The Analects',
    author: 'Confucius',
    attribution: 'Traditionally associated with Confucius',
    originalTitle: 'Lunyu (論語)',
    compositionDate: 'Compiled over time; textual fixing by the 2nd century BCE',
    translator: 'James Legge',
    summary:
      'A collection of sayings and conversations associated with Confucius and his students, formed through a history of compilation and interpretation.',
    sections: [
      {
        heading: 'A text with a history',
        paragraphs: [
          'The Analects (Lunyu 論語) gathers sayings and conversations associated with Confucius and his students. Its materials circulated in different forms, and the text was compiled over time rather than written as a single book all at once.',
          'The collection became a central source for later accounts of Confucius, but scholars debate how much of it can be traced to his own words. Reading it alongside other early materials helps keep that uncertainty in view.',
        ],
      },
      {
        heading: 'The linked translation',
        paragraphs: [
          'The Project Gutenberg record identifies James Legge as the translator of the linked English edition. A translation is one interpretive rendering of the collection; its choices should be distinguished from the ancient Chinese text and from newer translations.',
        ],
      },
    ],
    sources: [
      {
        label: 'Stanford Encyclopedia of Philosophy: Confucius',
        href: 'https://plato.stanford.edu/entries/confucius/',
      },
      {
        label: 'Project Gutenberg: The Analects of Confucius',
        href: 'https://www.gutenberg.org/ebooks/3330',
      },
    ],
    readingHref: 'https://www.gutenberg.org/ebooks/3330',
    readingLabel: 'Read James Legge’s English translation at Project Gutenberg',
    rightsNote:
      'Project Gutenberg identifies this ebook as public domain in the U.S. Public-domain status depends on local law and the translation or edition; check your jurisdiction before reuse.',
  },
  ...philosopherEntries,
  ...ideaEntries,
  ...workEntries,
];

export const libraryEntries: LibraryEntry[] = injectedPublishedContent?.entries ?? staticLibraryEntries;

const staticFeaturedQuote: FeaturedQuoteContent = {
  text: 'The unexamined life is not worth living.',
  speaker: 'Socrates, as represented by Plato',
  work: 'Plato’s Apology',
  passage: '38a',
  translator: 'Benjamin Jowett',
  context: 'In the dialogue’s courtroom setting, Socrates defends a life spent questioning himself and others. This is Plato’s literary account, not a verified transcript of the historical trial.',
  sourceHref: 'https://www.gutenberg.org/ebooks/1656',
  artwork: {
    kind: 'portrait',
    src: '/images/socrates-bust.jpg',
    alt: 'A marble bust identified as Socrates, photographed at the Vatican Museums.',
    creator: 'Joseolgon',
    sourceTitle: 'Bust of Socrates · Vatican Museums',
    license: 'CC BY 4.0',
    licenseHref: 'https://creativecommons.org/licenses/by/4.0/',
  },
};

export const featuredQuote: FeaturedQuoteContent | null = injectedPublishedContent
  ? injectedPublishedContent.featuredQuote
  : staticFeaturedQuote;

export function entryHref(entry: LibraryEntry): string {
  if (entry.kind === 'philosopher') return '/philosophers/' + entry.slug + '/';
  if (entry.kind === 'idea') return '/ideas/' + entry.slug + '/';
  return '/library/works/' + entry.slug + '/';
}

export function collectionHref(kind: EntryKind): string {
  if (kind === 'philosopher') return '/philosophers/';
  if (kind === 'idea') return '/ideas/';
  return '/library/';
}

export function entryKindLabel(kind: EntryKind): string {
  if (kind === 'philosopher') return 'Philosopher';
  if (kind === 'idea') return 'Idea';
  return 'Work';
}

export function entriesOfKind(kind: EntryKind): LibraryEntry[] {
  return libraryEntries.filter((entry) => entry.kind === kind);
}

export function entrySearchText(entry: LibraryEntry): string {
  const kindDetails =
    entry.kind === 'philosopher'
      ? entry.lifespan
      : entry.kind === 'work'
        ? [entry.author, entry.originalTitle, entry.translator].join(' ')
        : '';

  return [
    entry.title,
    entry.summary,
    kindDetails,
    ...entry.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
  ]
    .join(' ')
    .toLowerCase();
}

export function validateLibraryEntries(entries: LibraryEntry[] = libraryEntries): void {
  if (entries === libraryEntries) {
    for (const kind of ['philosopher', 'idea', 'work'] as const) {
      const count = entries.filter((entry) => entry.kind === kind).length;
      if (count < 30) {
        throw new Error('The ' + kind + ' collection must contain at least 30 entries.');
      }
    }
  }

  const paths = new Set<string>();

  for (const entry of entries) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) {
      throw new Error('Invalid library slug: ' + entry.slug);
    }

    const path = entryHref(entry);
    if (paths.has(path)) throw new Error('Duplicate library path: ' + path);
    paths.add(path);

    if (!entry.title.trim() || !entry.summary.trim() || entry.sections.length === 0) {
      throw new Error('Library entry is missing required reading content: ' + path);
    }

    if (entry.sources.length === 0) {
      throw new Error('Library entry must cite at least one source: ' + path);
    }

    const urls = entry.sources.map((source) => source.href);
    if (entry.kind === 'work') urls.push(entry.readingHref);

    for (const url of urls) {
      let parsed: URL;
      try {
        parsed = new URL(url);
      } catch {
        throw new Error('Invalid library URL in ' + path + ': ' + url);
      }
      if (parsed.protocol !== 'https:') {
        throw new Error('Library URLs must use HTTPS: ' + url);
      }
    }
  }
}

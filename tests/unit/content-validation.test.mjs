import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { validateArtworkUpload, validateContentPayload } from '../../resources/js/content/admin-content.ts';

const ideaPayload = {
  title: 'Ren',
  summary: 'A virtue discussed in the Analects.',
  artwork: { kind: 'concept', src: '/images/ideas/ren.svg', alt: 'Two forms joined by space.', credit: 'Original conceptual artwork by Aporia.' },
  sections: [{ heading: 'Meaning', paragraphs: ['Ren is expressed in context.'] }],
  sources: [{ label: 'Stanford Encyclopedia of Philosophy: Confucius', href: 'https://plato.stanford.edu/entries/confucius/' }],
};

const workPayload = {
  ...ideaPayload,
  artwork: { kind: 'cover', src: '/images/works/analects.svg', alt: 'Original cover.', credit: 'Original cover artwork by Aporia.' },
  author: 'Confucius',
  originalTitle: 'Lunyu',
  compositionDate: 'Compiled over time',
  translator: 'James Legge',
  readingHref: 'https://www.gutenberg.org/ebooks/3330',
  readingLabel: 'Read the Legge translation at Project Gutenberg',
  rightsNote: 'Public-domain status depends on jurisdiction and translation.',
};

const quotePayload = {
  text: 'The unexamined life is not worth living.',
  speaker: 'Socrates, as represented by Plato',
  work: 'Apology',
  passage: '38a',
  translator: 'Benjamin Jowett',
  context: 'Plato presents this statement in the dialogue’s courtroom setting.',
  sourceHref: 'https://www.gutenberg.org/ebooks/1656',
};

const philosopherPayload = {
  ...ideaPayload,
  artwork: {
    kind: 'portrait',
    src: 'https://upload.wikimedia.org/wikipedia/commons/portrait.jpg',
    alt: 'Portrait of Confucius.',
    creator: 'Kano Michinobu',
    sourceTitle: 'Portrait of Confucius by Michinobu Kano.jpg',
    license: 'Public domain',
    licenseHref: 'https://creativecommons.org/publicdomain/mark/1.0/',
  },
  lifespan: 'trad. 551–479 BCE',
};

test('accepts a sourced idea with structured prose and credited artwork', () => {
  assert.deepEqual(validateContentPayload('idea', 'ren', ideaPayload), []);
});

test('requires verified life dates and complete portrait attribution for philosophers', () => {
  assert.deepEqual(validateContentPayload('philosopher', 'confucius', philosopherPayload), []);
  const { lifespan, ...incomplete } = philosopherPayload;
  incomplete.artwork = { ...philosopherPayload.artwork, creator: '' };
  const issues = validateContentPayload('philosopher', 'confucius', incomplete);
  assert.ok(issues.some(({ code }) => code === 'lifespan.required'));
  assert.ok(issues.some(({ code }) => code === 'artwork.credit_required'));
});

test('rejects malformed slugs and entries without sources', () => {
  const issues = validateContentPayload('idea', 'Ren!', { ...ideaPayload, sources: [] });
  assert.ok(issues.some(({ code }) => code === 'slug.invalid'));
  assert.ok(issues.some(({ code }) => code === 'sources.required'));
});

test('rejects non-HTTPS citations and malformed sections', () => {
  const issues = validateContentPayload('idea', 'ren', {
    ...ideaPayload,
    sections: [{ heading: '', paragraphs: [] }],
    sources: [{ label: 'Reference', href: 'javascript:alert(1)' }],
  });
  assert.ok(issues.some(({ code }) => code === 'sections.invalid'));
  assert.ok(issues.some(({ code }) => code === 'sources.href_https'));
});

test('rejects unsafe artwork URLs while allowing project-local artwork', () => {
  const unsafe = validateContentPayload('idea', 'ren', {
    ...ideaPayload,
    artwork: { ...ideaPayload.artwork, src: 'javascript:alert(1)' },
  });
  assert.ok(unsafe.some(({ code }) => code === 'artwork.src_invalid'));
  assert.deepEqual(validateContentPayload('idea', 'ren', ideaPayload), []);
});

test('allows credited private media drafts but rejects them in public content', () => {
  const privateDraft = {
    ...ideaPayload,
    artwork: {
      ...ideaPayload.artwork,
      src: '',
      storageBucket: 'content-drafts',
      storagePath: 'drafts/10000000-0000-4000-8000-000000000001/ren/01234567-89ab-cdef-0123-456789abcdef.png',
      creator: 'Aporia',
      sourceTitle: 'Original test image',
      license: 'CC BY 4.0',
      licenseHref: 'https://creativecommons.org/licenses/by/4.0/',
    },
  };
  assert.deepEqual(validateContentPayload('idea', 'ren', privateDraft, { allowPrivateMedia: true }), []);
  assert.ok(validateContentPayload('idea', 'ren', privateDraft).some(({ code }) => code === 'artwork.private_media_unpublished'));
  const unsafe = structuredClone(privateDraft);
  unsafe.artwork.storagePath = 'drafts/../public/cover.svg';
  assert.ok(validateContentPayload('idea', 'ren', unsafe, { allowPrivateMedia: true }).some(({ code }) => code === 'artwork.private_path_invalid'));
});

test('allows only non-empty JPEG, PNG, and WebP uploads up to 10 MB', () => {
  assert.equal(validateArtworkUpload({ type: 'image/png', size: 256 }), null);
  assert.equal(validateArtworkUpload({ type: 'image/svg+xml', size: 256 }), 'artwork.file_type_invalid');
  assert.equal(validateArtworkUpload({ type: 'image/jpeg', size: 10 * 1024 * 1024 + 1 }), 'artwork.file_size_invalid');
  assert.equal(validateArtworkUpload({ type: 'image/webp', size: 0 }), 'artwork.file_size_invalid');
});

test('requires author, edition, and rights details for works', () => {
  const { author, originalTitle, compositionDate, translator, readingHref, readingLabel, rightsNote, ...incomplete } = workPayload;
  const issues = validateContentPayload('work', 'analects', incomplete);
  for (const code of ['author.required', 'originalTitle.required', 'compositionDate.required', 'translator.required', 'readingHref.https', 'readingLabel.required', 'rightsNote.required']) {
    assert.ok(issues.some((issue) => issue.code === code), 'missing issue ' + code);
  }
});

test('requires quote speaker, source, translation, and context', () => {
  const issues = validateContentPayload('featured_quote', 'home-quote', {
    ...quotePayload,
    speaker: '',
    sourceHref: '/local-source',
    translator: '',
    context: '',
  });
  for (const code of ['speaker.required', 'sourceHref.https', 'translator.required', 'context.required']) {
    assert.ok(issues.some((issue) => issue.code === code), 'missing issue ' + code);
  }
});

test('accepts source-mapped profile sections and optional research structures', () => {
  const payload = {
    ...philosopherPayload,
    sources: [
      { id: 'sep-nietzsche', label: 'Stanford Encyclopedia of Philosophy: Nietzsche', href: 'https://plato.stanford.edu/entries/nietzsche/' },
    ],
    sections: [{
      heading: 'Intellectual development',
      paragraphs: ['Nietzsche studied classical philology.'],
      paragraphCitations: [[{ sourceId: 'sep-nietzsche', locator: 'Life and works' }]],
      subsections: [{
        heading: 'Basel years',
        paragraphs: ['He taught at Basel before resigning.'],
        paragraphCitations: [[{ sourceId: 'sep-nietzsche', locator: 'Life and works' }]],
      }],
    }],
    timeline: [{
      date: '1869', datePrecision: 'exact', description: 'Appointed to teach classical philology at Basel.',
      citations: [{ sourceId: 'sep-nietzsche' }],
    }],
    readingGuide: [{ audience: 'new-to-nietzsche', title: 'Beyond Good and Evil', workSlug: 'beyond-good-and-evil', reason: 'A mature entry into his critique of philosophy and morality.' }],
    relationships: [{
      targetKind: 'philosopher', targetSlug: 'arthur-schopenhauer', targetTitle: 'Arthur Schopenhauer',
      type: 'influenced-by', note: 'Nietzsche engaged deeply with Schopenhauer before later revising his position.',
      citations: [{ sourceId: 'sep-nietzsche', locator: 'Early works' }],
    }],
  };
  assert.deepEqual(validateContentPayload('philosopher', 'friedrich-nietzsche', payload), []);
});

test('accepts a philosopher-specific reading guide for any profile', () => {
  const payload = {
    ...philosopherPayload,
    readingGuide: [{ audience: 'new-to-philosopher', title: 'Apology', reason: 'A concise starting point.', proposed: true }],
  };
  assert.deepEqual(validateContentPayload('philosopher', 'plato', payload), []);
});

test('rejects profile citations that do not resolve to the bibliography', () => {
  const payload = {
    ...philosopherPayload,
    sections: [{ heading: 'Life', paragraphs: ['A claim.'], paragraphCitations: [[{ sourceId: 'missing-source' }]] }],
  };
  assert.ok(validateContentPayload('philosopher', 'friedrich-nietzsche', payload).some(({ code }) => code === 'citations.source_missing'));
});

test('validates sourced Ideas editorial metadata and rejects unresolved citations', () => {
  const richIdea = {
    ...ideaPayload,
    sources: [{ id: 'sep-confucius', label: 'Stanford Encyclopedia of Philosophy: Confucius', href: 'https://plato.stanford.edu/entries/confucius/' }],
    centralQuestion: 'How can care become a practiced virtue?',
    category: 'Ethics and political philosophy',
    alternativeTerms: ['benevolence', 'humaneness'],
    inquiryAreas: ['Ethics', 'Moral psychology'],
    sections: [{
      heading: 'Meaning and practice',
      paragraphs: ['A concise, sourced account.'],
      paragraphCitations: [[{ sourceId: 'sep-confucius', locator: 'Virtues and Character Formation' }]],
    }],
    relationships: [{
      targetKind: 'philosopher',
      targetSlug: 'confucius',
      targetTitle: 'Confucius',
      type: 'discusses',
      note: 'The Analects presents this virtue through questions of conduct and relationship.',
      citations: [{ sourceId: 'sep-confucius', locator: 'Virtues and Character Formation' }],
    }],
    distinctions: [{
      label: '01',
      title: 'A cultivated disposition',
      explanation: 'The term names a quality expressed through relationships and practice.',
      citations: [{ sourceId: 'sep-confucius' }],
    }],
  };
  assert.deepEqual(validateContentPayload('idea', 'ren', richIdea), []);

  const unresolved = structuredClone(richIdea);
  unresolved.relationships[0].citations[0].sourceId = 'missing-source';
  assert.ok(validateContentPayload('idea', 'ren', unresolved).some(({ code }) => code === 'citations.source_missing'));

  const malformed = structuredClone(richIdea);
  malformed.centralQuestion = ' ';
  malformed.distinctions[0].citations = [];
  const codes = validateContentPayload('idea', 'ren', malformed).map(({ code }) => code);
  assert.ok(codes.includes('centralQuestion.required'));
  assert.ok(codes.includes('distinctions.invalid'));
});

test('rejects malformed profile timeline precision and relationship types', () => {
  const payload = {
    ...philosopherPayload,
    timeline: [{ date: '1879', datePrecision: 'guess', description: 'Left Basel.', citations: [] }],
    relationships: [{ targetKind: 'philosopher', targetSlug: 'x', targetTitle: 'X', type: 'agreed-with', note: 'Claim.', citations: [] }],
  };
  const codes = validateContentPayload('philosopher', 'friedrich-nietzsche', payload).map(({ code }) => code);
  assert.ok(codes.includes('timeline.invalid'));
  assert.ok(codes.includes('relationships.invalid'));
});

test('validates the Nietzsche profile source for the isolated local override', async () => {
  const profile = JSON.parse(await readFile(new URL('../../resources/content/friedrich-nietzsche-profile.json', import.meta.url), 'utf8'));
  assert.equal(profile.kind, 'philosopher');
  assert.equal(profile.slug, 'friedrich-nietzsche');
  assert.deepEqual(validateContentPayload(profile.kind, profile.slug, profile.payload), []);
  assert.ok(profile.payload.sections.length >= 8);
  assert.ok(profile.payload.sections.some((section) => section.subsections?.some((subsection) => subsection.heading === 'Will to power')));
  assert.ok(profile.payload.timeline.every((event) => event.citations.length > 0));
  assert.ok(profile.payload.readingGuide.filter((item) => item.proposed).length >= 2);
  assert.equal(profile.payload.relationships.some((relation) => relation.targetSlug === 'beyond-good-and-evil'), true);
});

test('validates each authored Ancient batch-one philosopher payload', async () => {
  for (const slug of ['socrates', 'plato', 'aristotle', 'epicurus']) {
    const record = JSON.parse(await readFile(new URL(`../../resources/content/philosopher-expansion/${slug}.json`, import.meta.url), 'utf8'));
    assert.equal(record.kind, 'philosopher');
    assert.equal(record.slug, slug);
    assert.ok(['standard', 'comprehensive'].includes(record.payload.editorialDepth));
    assert.deepEqual(validateContentPayload(record.kind, record.slug, record.payload), []);
  }
});

test('validates all authored Idea articles against the existing 30-entry catalog', async () => {
  const records = JSON.parse(await readFile(new URL('../../resources/content/idea-expansion.json', import.meta.url), 'utf8'));
  const catalog = await readFile(new URL('../../resources/js/content/ideas.ts', import.meta.url), 'utf8');
  const baseline = await readFile(new URL('../../resources/js/content/library.ts', import.meta.url), 'utf8');
  const catalogSlugs = [
    ...[...catalog.matchAll(/slug:\s*'([^']+)'/g)].map((match) => match[1]),
    ...[...baseline.matchAll(/kind:\s*'idea',\s*slug:\s*'([^']+)'/g)].map((match) => match[1]),
  ].sort();

  assert.equal(records.length, 30);
  assert.deepEqual(records.map((record) => record.slug).sort(), catalogSlugs);
  for (const record of records) {
    assert.equal(Object.hasOwn(record, 'summary'), false, record.slug + ': preserve the existing directory summary');
    assert.equal(Object.hasOwn(record, 'artwork'), false, record.slug + ': preserve existing artwork and attribution');
    assert.ok(record.centralQuestion, record.slug + ': central question');
    assert.ok(record.category, record.slug + ': category');
    assert.ok(record.sections.length >= 4, record.slug + ': article sections');
    const sourceIds = new Set(record.sources.map((source) => source.id));
    const sections = record.sections.map((section) => ({
      heading: section.heading,
      paragraphs: section.paragraphs.map(({ text }) => text),
      paragraphCitations: section.paragraphs.map(({ citations }) => citations),
    }));
    for (const section of record.sections) {
      assert.equal(section.paragraphs.every(({ citations }) => citations.length > 0), true, record.slug + ': uncited paragraph in ' + section.heading);
      assert.equal(section.paragraphs.every(({ citations }) => citations.every(({ sourceId }) => sourceIds.has(sourceId))), true, record.slug + ': citation source missing');
    }
    const payload = {
      title: record.slug,
      summary: 'A concise directory summary remains in the existing catalog.',
      artwork: { kind: 'concept', src: '/images/ideas/concept.svg', alt: 'Original concept illustration.', credit: 'Original conceptual artwork by Aporia.' },
      category: record.category,
      alternativeTerms: record.alternativeTerms,
      subtitle: record.subtitle,
      centralQuestion: record.centralQuestion,
      inquiryAreas: record.inquiryAreas,
      sections,
      sources: record.sources,
      distinctions: record.distinctions,
      debates: record.debates,
      editorialNotes: record.editorialNotes,
      relationships: record.relationships,
      recommendedReading: record.recommendedReading,
    };
    assert.deepEqual(validateContentPayload('idea', record.slug, payload), [], record.slug);
  }
});

test('keeps authored Idea articles free of repeated section headings and exact duplicate paragraphs', async () => {
  const records = JSON.parse(await readFile(new URL('../../resources/content/idea-expansion.json', import.meta.url), 'utf8'));

  for (const record of records) {
    const headings = record.sections.map(({ heading }) => heading.trim());
    assert.equal(new Set(headings).size, headings.length, record.slug + ': repeated section heading');

    const paragraphs = record.sections.flatMap(({ paragraphs }) => paragraphs.map(({ text }) => text.trim()));
    assert.equal(new Set(paragraphs).size, paragraphs.length, record.slug + ': exact duplicate paragraph');

    for (const section of record.sections) {
      for (const paragraph of section.paragraphs) {
        const sourceIds = paragraph.citations.map(({ sourceId }) => sourceId);
        assert.equal(new Set(sourceIds).size, sourceIds.length, record.slug + ': duplicate source citation');
      }
    }
  }
});

test('keeps authored Idea relationships and reading recommendations on existing catalog routes', async () => {
  const records = JSON.parse(await readFile(new URL('../../resources/content/idea-expansion.json', import.meta.url), 'utf8'));
  const [ideas, baseline, philosophers, works] = await Promise.all([
    readFile(new URL('../../resources/js/content/ideas.ts', import.meta.url), 'utf8'),
    readFile(new URL('../../resources/js/content/library.ts', import.meta.url), 'utf8'),
    readFile(new URL('../../resources/js/content/philosophers.ts', import.meta.url), 'utf8'),
    readFile(new URL('../../resources/js/content/works.ts', import.meta.url), 'utf8'),
  ]);
  const slugs = (text) => new Set([...text.matchAll(/slug:\s*'([^']+)'/g)].map((match) => match[1]));
  const ideaSlugs = slugs(ideas);
  for (const match of baseline.matchAll(/kind:\s*'idea',\s*slug:\s*'([^']+)'/g)) ideaSlugs.add(match[1]);
  const philosopherSlugs = slugs(philosophers);
  for (const match of baseline.matchAll(/kind:\s*'philosopher',\s*slug:\s*'([^']+)'/g)) philosopherSlugs.add(match[1]);
  const workSlugs = slugs(works);

  for (const entry of records) {
    for (const relationship of entry.relationships ?? []) {
      const targets = relationship.targetKind === 'idea'
        ? ideaSlugs
        : relationship.targetKind === 'philosopher' ? philosopherSlugs : workSlugs;
      assert.ok(targets.has(relationship.targetSlug), `${entry.slug} links to missing ${relationship.targetKind}:${relationship.targetSlug}`);
    }
    for (const recommendation of entry.recommendedReading ?? []) {
      assert.ok(workSlugs.has(recommendation.workSlug), `${entry.slug} recommends missing work:${recommendation.workSlug}`);
    }
  }
});

test('exports the expanded article payload for every existing Idea, including Nihilism', async () => {
  const compile = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.build.json'], {
    cwd: process.cwd(), stdio: 'ignore',
  });
  assert.equal(compile.status, 0, 'compile the static catalog before exporting it');
  const authored = JSON.parse(await readFile(new URL('../../resources/content/idea-expansion.json', import.meta.url), 'utf8'));
  const { readStaticContent } = await import('../../scripts/static-content-export.mjs');
  const { entries } = await readStaticContent();

  assert.equal(entries.filter((entry) => entry.kind === 'idea').length, 30);
  for (const record of authored) {
    const entry = entries.find((candidate) => candidate.kind === 'idea' && candidate.slug === record.slug);
    assert.ok(entry, record.slug + ': static catalog route exists');
    assert.equal(entry.sections.length, record.sections.length, record.slug + ': expanded sections reach the renderer');
    assert.equal(entry.centralQuestion, record.centralQuestion, record.slug + ': editorial question reaches the renderer');
    assert.equal(entry.sources.length, record.sources.length, record.slug + ': expanded bibliography reaches the renderer');
  }
});

test('requires a Library slug or an explicit proposed-record marker for recommendations', () => {
  const payload = {
    ...philosopherPayload,
    readingGuide: [{ audience: 'deeper-study', title: 'An unpublished work', reason: 'Not catalogued yet.' }],
  };
  assert.ok(validateContentPayload('philosopher', 'friedrich-nietzsche', payload).some(({ code }) => code === 'readingGuide.invalid'));
});

test('loads the approved Nietzsche profile and every authored expansion for local publication', async () => {
  const { readExpandedPhilosopherRecords } = await import('../../scripts/profile-expansion-source.mjs');
  const records = await readExpandedPhilosopherRecords();
  const remainingSlugs = [
    'al-ghazali', 'augustine-of-hippo', 'averroes', 'avicenna', 'baruch-spinoza', 'confucius',
    'david-hume', 'dogen', 'epictetus', 'henry-david-thoreau', 'ibn-khaldun', 'immanuel-kant',
    'jean-jacques-rousseau', 'john-locke', 'john-stuart-mill', 'karl-marx', 'laozi', 'maimonides',
    'marcus-aurelius', 'mary-wollstonecraft', 'mencius', 'nagarjuna', 'rene-descartes',
    'simone-de-beauvoir', 'shankara', 'soren-kierkegaard', 'thomas-hobbes', 'w-e-b-du-bois',
    'xunzi', 'zhuangzi',
  ].sort();
  const alreadyExpandedSlugs = ['aristotle', 'epicurus', 'plato', 'socrates'];
  assert.deepEqual(records.map((record) => record.slug), [
    'friedrich-nietzsche', ...[...remainingSlugs, ...alreadyExpandedSlugs].sort(),
  ]);
  assert.equal(remainingSlugs.length, 30);
  assert.ok(records.every((record) => record.kind === 'philosopher' && record.payload.sections.length >= 6));
  for (const record of records) {
    assert.deepEqual(validateContentPayload(record.kind, record.slug, record.payload), [], record.slug);
    for (const section of record.payload.sections) {
      assert.equal(section.paragraphCitations?.length, section.paragraphs.length, record.slug + ': ' + section.heading);
    }
  }
});

test('links Dogen primary-text citations to the translated Shobogenzo', async () => {
  const record = JSON.parse(await readFile(new URL('../../resources/content/philosopher-expansion/dogen.json', import.meta.url), 'utf8'));
  const primary = record.payload.sources.find(({ id }) => id === 'primary');
  assert.equal(primary.href, 'https://www.bdk.or.jp/document/dgtl-dl/dBET_T2582_Shobogenzo1_2009.pdf');
  assert.ok(record.payload.sections.some((section) =>
    section.paragraphCitations?.flat().some((citation) => citation.sourceId === 'primary' && citation.locator.includes('Uji'))
  ));
});

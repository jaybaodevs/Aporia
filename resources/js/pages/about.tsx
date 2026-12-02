import EntryArtwork from '../components/entry-artwork';
import { philosopherArtwork } from '../content/artwork';

const principles = [
  ['Intellectual Curiosity', 'Encourage questions and leave room for readers to form their own conclusions.'],
  ['Academic Integrity', 'Support factual claims with reliable, traceable sources.'],
  ['Historical Context', 'Consider ideas in the circumstances and traditions that shaped them.'],
  ['Accessible Knowledge', 'Make difficult ideas approachable without stripping away their meaning.'],
];
const methods = [
  ['Primary Sources', 'Connect readers with original philosophical works.'],
  ['Scholarly References', 'Pair factual summaries with appropriate scholarly and primary sources.'],
  ['Responsible Interpretation', 'Make room for historical context, disagreement, ambiguity, and interpretation.'],
  ['Translations and Editions', 'Identify authors, translators, editions, and bibliographic details where available.'],
  ['Copyright and Attribution', 'Respect authorship, artwork licensing, translations, and copyright.'],
  ['Lawful Reading Access', 'Link to legitimate external texts instead of copying editions into the library.'],
];

export default function AboutPage() {
  return (
    <article className="about-editorial">
      <header className="about-hero page-frame" data-scroll-reveal>
        <div><p className="eyebrow">About Aporia / Our identity</p><h1>A place to read, question, and return.</h1><p>Aporia is an independent philosophy library made for readers who want careful introductions and reliable paths to original works.</p></div>
        <EntryArtwork artwork={philosopherArtwork({ slug: 'augustine-of-hippo' })} placement="reading" />
      </header>
      <section className="about-name" id="identity" data-scroll-reveal><div className="page-frame about-split"><div><p className="eyebrow">01 / Behind the name</p><h2>The beauty of uncertainty.</h2><div className="about-greek" lang="grc">ἀπορία</div><p className="about-transliteration">aporia</p></div><div className="about-body"><p>Aporia describes perplexity or intellectual difficulty: a point at which an inquiry reaches an apparent impasse. In philosophical dialogue, such uncertainty can expose the limits of an answer and invite further examination.</p><p>Our name reflects that openness to questions in the pursuit of understanding.</p><a href="https://plato.stanford.edu/entries/plato-ethics/">Read more in the Stanford Encyclopedia of Philosophy ↗</a></div></div></section>
      <section className="page-frame about-section about-split" id="purpose" data-scroll-reveal><div><p className="eyebrow">02 / Our purpose</p><h2>Understanding through inquiry.</h2></div><div className="about-body"><p>Aporia makes philosophical thought approachable through careful introductions to thinkers and ideas, and paths to original works. It encourages independent inquiry while preserving complexity, disagreement, and historical context.</p><p>Philosophers are presented as individual thinkers, not as representatives of entire traditions.</p></div></section>
      <section className="page-frame about-section" id="editorial-principles" data-scroll-reveal><p className="eyebrow">03 / What guides us</p><h2>Principles of inquiry.</h2><div className="about-principles" data-scroll-reveal-group>{principles.map(([title, description], i) => <div key={title} data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key={'about-principle:' + title}><span>0{i + 1}</span><h3>{title}</h3><p>{description}</p></div>)}</div></section>
      <section className="page-frame about-section about-split" id="sources-methodology" data-scroll-reveal><div><p className="eyebrow">04 / Sources and methodology</p><h2>Knowledge deserves context.</h2></div><div className="about-methods" data-scroll-reveal-group>{methods.map(([title, description]) => <div key={title} data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key={'about-method:' + title}><h3>{title}</h3><p>{description}</p></div>)}</div></section>
      <section className="page-frame about-section about-ending" data-scroll-reveal><p className="eyebrow">05 / A growing collection</p><h2>The pursuit of understanding <em>never truly ends.</em></h2><p>The library is being built gradually. Its current entries are a small starting collection, not a complete account of philosophy or its many global traditions.</p><p>Read carefully. Question freely. Return often.</p><a href="/library/">Explore the library ↗</a></section>
    </article>
  );
}

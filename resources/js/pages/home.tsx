import EntryList from '../components/entry-list';
import QuoteSpotlight from '../components/quote-spotlight';
import { requestGlobalSearchOpen } from '../components/global-search';
import { featuredQuotes, libraryEntries } from '../content/library';

const shelves = [
  {
    href: '/philosophers/',
    title: 'Philosophers',
    description: 'Read about lives, works, and questions that shaped distinct ways of thinking.',
  },
  {
    href: '/ideas/',
    title: 'Ideas',
    description: 'Approach philosophical concepts through context, disagreement, and sources.',
  },
  {
    href: '/library/',
    title: 'Works',
    description: 'Find original texts and editions with bibliographic and rights information.',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero page-frame" aria-labelledby="hero-title">
        <figure className="hero__artwork" data-scroll-reveal>
          <img
            src="/images/wanderer-above-fog.jpg"
            alt="A lone traveler stands on a rocky summit above a sea of mist and distant mountains."
            width="2327"
            height="2980"
            fetchPriority="high"
          />
          <figcaption>
            <span>Caspar David Friedrich</span>
            <span>Wanderer above the Sea of Fog, c. 1818 · Source: <a href="https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a></span>
          </figcaption>
        </figure>

        <div className="hero__copy" data-scroll-reveal>
          <h1 id="hero-title">
            A place to read
            <em>the questions that endure.</em>
          </h1>
          <p className="eyebrow">An independent philosophy library</p>
          <p className="hero__intro">
            Explore philosophers, ideas, and works through careful introductions and sources
            that stay close to the page.
          </p>
          <div className="hero__actions">
            <a className="button-link" href="/philosophers/">
              Browse philosophers
            </a>
            <a className="text-link" href="/search/" onClick={(event) => { event.preventDefault(); requestGlobalSearchOpen(); }}>
              Search the library
            </a>
          </div>
          <p className="hero__note">A considered collection, growing one entry at a time.</p>
        </div>
      </section>

      {featuredQuotes.length > 0 && <QuoteSpotlight quotes={featuredQuotes} />}

      <section className="question-section page-frame" aria-labelledby="question-title" data-scroll-reveal>
        <div className="section-heading">
          <p className="eyebrow">A first way in</p>
          <h2 id="question-title">Begin with a question.</h2>
          <p>Follow a question into the ideas already gathered in the library.</p>
        </div>
        <ul className="question-list" data-scroll-reveal-group>
          <li data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key="home-question:eudaimonia"><a href="/ideas/eudaimonia/">What does it mean to live well?</a></li>
          <li data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key="home-question:socratic-questioning"><a href="/ideas/socratic-questioning/">How do we examine what we believe?</a></li>
          <li data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key="home-question:nihilism"><a href="/ideas/nihilism/">What happens when inherited values lose their force?</a></li>
        </ul>
      </section>

      <section className="shelves-section page-frame" aria-labelledby="shelves-title" data-scroll-reveal>
        <div className="section-heading">
          <h2 id="shelves-title">Choose a shelf.</h2>
          <p>Begin with a person, a question, or a work already waiting to be read.</p>
          <p className="eyebrow">A first way in</p>
        </div>
        <ul className="shelf-list" data-scroll-reveal-group>
          {shelves.map((shelf) => (
            <li key={shelf.href} data-scroll-reveal data-scroll-reveal-stagger data-scroll-reveal-key={'home-shelf:' + shelf.href}>
              <a href={shelf.href}>
                <span className="shelf-list__title">{shelf.title}</span>
                <span className="shelf-list__description">{shelf.description}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="featured-section page-frame" aria-labelledby="featured-title" data-scroll-reveal>
        <div className="section-heading section-heading--row">
          <div>
            <h2 id="featured-title">A few places to begin.</h2>
            <p className="eyebrow">From the collection</p>
          </div>
          <a className="text-link" href="/search/" onClick={(event) => { event.preventDefault(); requestGlobalSearchOpen(); }}>
            Search all entries
          </a>
        </div>
        <EntryList entries={libraryEntries.slice(0, 6)} showArtwork={false} />
      </section>

      <section className="closing-section page-frame" aria-labelledby="closing-title" data-scroll-reveal>
        <h2 id="closing-title">Read closely. Leave room for questions.</h2>
        <p className="eyebrow">The pursuit of understanding</p>
        <p>
          Aporia is an independent work in progress, built around careful reading and the
          sources that help ideas stay in view.
        </p>
        <a className="text-link" href="/about/">
          Read our editorial approach
        </a>
      </section>
      <section className="home-about" aria-labelledby="home-about-title" data-scroll-reveal>
        <div className="page-frame home-about__inner">
          <div className="home-about__heading"><p className="eyebrow">The philosophy behind Aporia</p></div>
          <div className="home-about__word"><span lang="grc">ἀπορία</span><em>aporia</em><p className="eyebrow">Ancient Greek · noun</p></div>
          <div className="home-about__copy"><h2 id="home-about-title">Understanding begins with <em>a question.</em></h2><p>Aporia is an independent philosophy library dedicated to exploring the thinkers, ideas, and works that have shaped human understanding.</p><p>A place for intellectual curiosity, careful reading, and questions worth returning to.</p><a href="/about/">Learn more about Aporia <span aria-hidden="true">↗</span></a></div>
        </div>
      </section>
    </>
  );
}

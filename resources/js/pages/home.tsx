import EntryList from '../components/entry-list';
import QuoteSpotlight from '../components/quote-spotlight';
import { featuredQuote, libraryEntries } from '../content/library';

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
        <figure className="hero__artwork">
          <img
            src="/images/wanderer-above-fog.jpg"
            alt="A lone traveler stands on a rocky summit above a sea of mist and distant mountains."
            width="2327"
            height="2980"
            fetchPriority="high"
          />
          <figcaption>
            <span>Caspar David Friedrich</span>
            <span>Wanderer above the Sea of Fog, c. 1818</span>
          </figcaption>
        </figure>

        <div className="hero__copy">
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
            <a className="text-link" href="/search/">
              Search the library
            </a>
          </div>
          <p className="hero__note">A considered collection, growing one entry at a time.</p>
        </div>
      </section>

      {featuredQuote && <QuoteSpotlight quote={featuredQuote} />}

      <section className="shelves-section page-frame" aria-labelledby="shelves-title">
        <div className="section-heading">
          <h2 id="shelves-title">Choose a shelf.</h2>
          <p>Begin with a person, a question, or a work already waiting to be read.</p>
          <p className="eyebrow">A first way in</p>
        </div>
        <ul className="shelf-list">
          {shelves.map((shelf) => (
            <li key={shelf.href}>
              <a href={shelf.href}>
                <span className="shelf-list__title">{shelf.title}</span>
                <span className="shelf-list__description">{shelf.description}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="featured-section page-frame" aria-labelledby="featured-title">
        <div className="section-heading section-heading--row">
          <div>
            <h2 id="featured-title">A few places to begin.</h2>
            <p className="eyebrow">From the collection</p>
          </div>
          <a className="text-link" href="/search/">
            Search all entries
          </a>
        </div>
        <EntryList entries={libraryEntries.slice(0, 6)} showArtwork={false} />
      </section>

      <section className="closing-section page-frame" aria-labelledby="closing-title">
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
    </>
  );
}

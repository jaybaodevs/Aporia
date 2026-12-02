import { useEffect, useRef } from 'react';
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
  const artworkRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const artwork = artworkRef.current;
    if (!artwork) return;

    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!pointer.matches || reducedMotion.matches) return;

    let animationFrame = 0;
    let clientX = 0;
    let clientY = 0;

    const reset = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      artwork.style.removeProperty('--spotlight-x');
      artwork.style.removeProperty('--spotlight-y');
      delete artwork.dataset.spotlightActive;
    };

    const update = () => {
      animationFrame = 0;
      if (document.visibilityState !== 'visible' || reducedMotion.matches) {
        reset();
        return;
      }

      const rect = artwork.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      artwork.style.setProperty('--spotlight-x', `${(x * 100).toFixed(1)}%`);
      artwork.style.setProperty('--spotlight-y', `${(y * 100).toFixed(1)}%`);
      artwork.dataset.spotlightActive = 'true';
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return;
      clientX = event.clientX;
      clientY = event.clientY;
      if (!animationFrame) animationFrame = window.requestAnimationFrame(update);
    };

    const onMotionPreferenceChange = () => {
      if (document.visibilityState !== 'visible' || reducedMotion.matches) reset();
    };

    artwork.addEventListener('pointermove', onPointerMove);
    artwork.addEventListener('pointerleave', reset);
    document.addEventListener('visibilitychange', onMotionPreferenceChange);
    reducedMotion.addEventListener('change', onMotionPreferenceChange);

    return () => {
      artwork.removeEventListener('pointermove', onPointerMove);
      artwork.removeEventListener('pointerleave', reset);
      document.removeEventListener('visibilitychange', onMotionPreferenceChange);
      reducedMotion.removeEventListener('change', onMotionPreferenceChange);
      reset();
    };
  }, []);

  return (
    <>
      <section className="hero page-frame" aria-labelledby="hero-title">
        <figure className="hero__artwork" ref={artworkRef}>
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
            <a className="text-link" href="/search/" onClick={(event) => { event.preventDefault(); requestGlobalSearchOpen(); }}>
              Search the library
            </a>
          </div>
          <p className="hero__note">A considered collection, growing one entry at a time.</p>
        </div>
      </section>

      {featuredQuotes.length > 0 && <QuoteSpotlight quotes={featuredQuotes} />}

      <section className="question-section page-frame" aria-labelledby="question-title">
        <div className="section-heading">
          <p className="eyebrow">A first way in</p>
          <h2 id="question-title">Begin with a question.</h2>
          <p>Follow a question into the ideas already gathered in the library.</p>
        </div>
        <ul className="question-list">
          <li><a href="/ideas/eudaimonia/">What does it mean to live well?</a></li>
          <li><a href="/ideas/socratic-questioning/">How do we examine what we believe?</a></li>
          <li><a href="/ideas/nihilism/">What happens when inherited values lose their force?</a></li>
        </ul>
      </section>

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
          <a className="text-link" href="/search/" onClick={(event) => { event.preventDefault(); requestGlobalSearchOpen(); }}>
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
      <section className="home-about" aria-labelledby="home-about-title">
        <div className="page-frame home-about__inner">
          <div className="home-about__heading"><p className="eyebrow">The philosophy behind Aporia</p></div>
          <div className="home-about__word"><span lang="grc">ἀπορία</span><em>aporia</em><p className="eyebrow">Ancient Greek · noun</p></div>
          <div className="home-about__copy"><h2 id="home-about-title">Understanding begins with <em>a question.</em></h2><p>Aporia is an independent philosophy library dedicated to exploring the thinkers, ideas, and works that have shaped human understanding.</p><p>A place for intellectual curiosity, careful reading, and questions worth returning to.</p><a href="/about/">Learn more about Aporia <span aria-hidden="true">↗</span></a></div>
        </div>
      </section>
    </>
  );
}

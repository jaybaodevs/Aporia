import { useEffect, useState } from 'react';
import type { FeaturedQuoteContent } from '../content/library';

export function quoteForMinute(quotes: FeaturedQuoteContent[], epochMilliseconds: number) {
  if (quotes.length === 0) return null;
  const ordered = [...quotes].sort((a, b) => a.slug.localeCompare(b.slug));
  const index = Math.floor(epochMilliseconds / 60_000) % ordered.length;
  return ordered[index];
}

export default function QuoteSpotlight({ quotes }: { quotes: FeaturedQuoteContent[] }) {
  const [quote, setQuote] = useState(quotes[0]);
  const [isFading, setIsFading] = useState(false);
  useEffect(() => {
    if (quotes.length > 1) setQuote(quoteForMinute(quotes, Date.now()) ?? quotes[0]);
  }, [quotes]);
  useEffect(() => {
    if (quotes.length < 2) return;
    let swapTimeout: number | undefined;
    let interval: number | undefined;
    const update = () => {
      setIsFading(true);
      swapTimeout = window.setTimeout(() => {
        setQuote(quoteForMinute(quotes, Date.now()) ?? quotes[0]);
        setIsFading(false);
      }, 180);
    };
    const timeout = window.setTimeout(() => {
      update();
      interval = window.setInterval(update, 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      window.clearTimeout(timeout);
      if (swapTimeout !== undefined) window.clearTimeout(swapTimeout);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [quotes]);
  if (!quote) return null;
  const artwork = quote.artwork;

  return (
    <section className={`quote-spotlight${isFading ? ' quote-spotlight--fading' : ''}`} aria-labelledby="quote-spotlight-title">
      <div className="quote-spotlight__inner">
        <figure className="quote-spotlight__portrait">
          <div className="quote-spotlight__portrait-frame">
            <img src={artwork.src} alt={artwork.alt} loading="lazy" decoding="async" />
          </div>
          <figcaption>
            <span className="quote-spotlight__portrait-name">{quote.speaker}</span>
            {artwork.kind === 'portrait'
              ? <span>{artwork.creator} · <a href={artwork.licenseHref} target="_blank" rel="noopener noreferrer">{artwork.license}</a></span>
              : <span>{artwork.credit}</span>}
          </figcaption>
        </figure>

        <div className="quote-spotlight__content">
          <p className="eyebrow quote-spotlight__eyebrow">A line worth returning to</p>
          <h2 id="quote-spotlight-title" className="visually-hidden">Featured philosophical quotation</h2>
          <blockquote><span className="quote-spotlight__mark" aria-hidden="true">“</span><p>{quote.text}</p></blockquote>
          <p className="quote-spotlight__author">{quote.speaker}</p>
          <p className="quote-spotlight__source">
            {quote.work} · {quote.passage} · translated by {quote.translator} ·{' '}
            <a href={quote.sourceHref} target="_blank" rel="noopener noreferrer">Source</a>
          </p>
          <div className="quote-spotlight__context">
            <p className="eyebrow">The context</p>
            <p>{quote.context}</p>
          </div>
          <a className="quote-spotlight__link" href={quote.philosopherHref}>Explore the philosophy <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>
  );
}

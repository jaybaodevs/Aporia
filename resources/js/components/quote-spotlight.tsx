import type { FeaturedQuoteContent } from '../content/library';

export default function QuoteSpotlight({ quote }: { quote: FeaturedQuoteContent }) {
  const artwork = quote.artwork;

  return (
    <section className="quote-spotlight" aria-labelledby="quote-spotlight-title">
      <figure className="quote-spotlight__portrait">
        <img src={artwork.src} alt={artwork.alt} width="960" height="1440" loading="lazy" decoding="async" />
        <figcaption>
          <span>{artwork.kind === 'portrait' ? artwork.sourceTitle : artwork.credit}</span>
          {artwork.kind === 'portrait' && <span>
            Photo by {artwork.creator} Â·{' '}
            <a href={artwork.licenseHref} target="_blank" rel="noopener noreferrer">{artwork.license}</a>
          </span>}
        </figcaption>
      </figure>

      <div className="quote-spotlight__content">
        <div className="quote-spotlight__opening">
          <p className="eyebrow">A line worth returning to</p>
          <h2 id="quote-spotlight-title" className="visually-hidden">A philosopher’s question</h2>
          <blockquote role="blockquote"><p>“{quote.text}”</p></blockquote>
        </div>

        <div className="quote-spotlight__details">
          <div className="quote-spotlight__attribution">
            <p className="eyebrow">Attributed to</p>
            <p className="quote-spotlight__author">{quote.speaker}</p>
            <p className="quote-spotlight__source">
              {quote.work} · {quote.passage} · translated by {quote.translator}
            </p>
          </div>

          <div className="quote-spotlight__context">
            <p className="eyebrow">Context</p>
            <p>{quote.context}</p>
          </div>
        </div>

        <a className="button-link quote-spotlight__link" href={quote.sourceHref} target="_blank" rel="noopener noreferrer">
          Read the cited source
        </a>
      </div>
    </section>
  );
}

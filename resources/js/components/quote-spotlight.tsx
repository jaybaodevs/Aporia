export default function QuoteSpotlight() {
  return (
    <section className="quote-spotlight" aria-labelledby="quote-spotlight-title">
      <figure className="quote-spotlight__portrait">
        <img
          src="/images/socrates-bust.jpg"
          alt="A marble bust identified as Socrates, photographed at the Vatican Museums."
          width="960"
          height="1440"
          loading="lazy"
          decoding="async"
        />
        <figcaption>
          <span>Bust of Socrates · Vatican Museums</span>
          <span>
            Photo by{' '}
            <a
              href="https://commons.wikimedia.org/wiki/File:Bust_of_Socrates.jpg"
              target="_blank"
              rel="noopener noreferrer"
            >
              Joseolgon
            </a>
            {' · '}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
            >
              CC BY 4.0
            </a>
          </span>
        </figcaption>
      </figure>

      <div className="quote-spotlight__content">
        <div className="quote-spotlight__opening">
          <p className="eyebrow">A line worth returning to</p>
          <h2 id="quote-spotlight-title" className="visually-hidden">
            A philosopher’s question
          </h2>
          <blockquote role="blockquote">
            <p>“The unexamined life is not worth living.”</p>
          </blockquote>
        </div>

        <div className="quote-spotlight__details">
          <div className="quote-spotlight__attribution">
            <p className="eyebrow">In Plato’s account</p>
            <p className="quote-spotlight__author">
              <a href="/philosophers/socrates/">Socrates, as represented by Plato</a>
            </p>
            <p className="quote-spotlight__source">
              Plato, <cite>Apology</cite> 38a · translated by Benjamin Jowett
            </p>
          </div>

          <div className="quote-spotlight__context">
            <p className="eyebrow">At the trial</p>
            <p>
              In the dialogue’s courtroom setting, Socrates defends a life spent questioning
              himself and others. This is Plato’s literary account, not a verified transcript
              of the historical trial.
            </p>
          </div>
        </div>

        <a className="button-link quote-spotlight__link" href="/philosophers/socrates/">
          Learn more
        </a>
      </div>
    </section>
  );
}
export default function AboutPage() {
  return (
    <div className="about-page page-frame">
      <header className="page-heading">
        <h1>A place to read, question, and return.</h1>
        <p className="eyebrow">About the library</p>
        <p className="page-heading__intro">
          Aporia is an independent philosophy library made for readers who want careful
          introductions and reliable paths to original works.
        </p>
      </header>

      <div className="about-copy">
        <section>
          <h2>How we approach philosophy</h2>
          <p>
            We explain difficult ideas in plain language while preserving disagreement and
            historical context. Philosophers are presented as individual thinkers, not as
            representatives of entire traditions.
          </p>
        </section>
        <section>
          <h2>Sources and reading</h2>
          <p>
            Factual summaries are paired with scholarly or primary sources. When a work is
            available elsewhere, its author, edition or translator, and rights context are
            identified. Aporia links to external texts rather than copying editions into the
            library.
          </p>
        </section>
        <section>
          <h2>A growing collection</h2>
          <p>
            The library is being built gradually. Its current entries are a small starting
            collection, not a complete account of philosophy or its many global traditions.
          </p>
        </section>
      </div>
    </div>
  );
}

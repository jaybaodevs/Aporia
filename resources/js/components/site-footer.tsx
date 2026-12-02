import { libraryEntries } from '../content/library';
import { requestGlobalSearchOpen } from './global-search';

const collectionCounts = {
  philosopher: libraryEntries.filter((entry) => entry.kind === 'philosopher').length,
  idea: libraryEntries.filter((entry) => entry.kind === 'idea').length,
  work: libraryEntries.filter((entry) => entry.kind === 'work').length,
};

const aboutLinks = [
  { href: '/about/#identity', label: 'Our identity' },
  { href: '/about/#purpose', label: 'Our purpose' },
  { href: '/about/#editorial-principles', label: 'Editorial principles' },
  { href: '/about/#sources-methodology', label: 'Sources & methodology' },
];

export default function SiteFooter({ path }: { path: string }) {
  const compactClosing = path === '/' || path === '/about/';

  return (
    <footer className="site-footer">
      <section className="site-footer__closing" data-compact-closing={compactClosing} aria-label="Aporia's closing note" data-scroll-reveal>
        <div className="site-footer__closing-inner page-frame">
          <div>
            <div className="site-footer__closing-labels">
              <p className="eyebrow">An independent philosophy library</p>
              <span>Est. in curiosity</span>
            </div>
            {!compactClosing && <h2>There is always another <em>question worth asking.</em></h2>}
            {!compactClosing && <p className="site-footer__closing-note">Read carefully. Question freely. Return often.</p>}
          </div>
          <a className="site-footer__top" href="#site-top">
            <span>Back to top</span><span className="site-footer__top-arrow" aria-hidden="true">↑</span>
          </a>
        </div>
      </section>

      <div className="site-footer__main page-frame" data-scroll-reveal>
        <div className="site-footer__brand">
          <a className="wordmark wordmark--footer" href="/" aria-label="Aporia home">
            <img className="wordmark__symbol" src="/brand/aporia-emblem.svg" alt="" width="100" height="100" />
            <span>APORIA</span>
          </a>
          <p className="site-footer__tagline">The Pursuit of Understanding</p>
          <p className="site-footer__description">An independent library exploring the thinkers, ideas, and works that shape human understanding.</p>
          <p className="site-footer__name"><span lang="grc">ἀπορία</span><span aria-hidden="true"> — </span><em>aporia</em></p>
        </div>

        <nav className="site-footer__navigation" aria-label="The collection">
          <h2>The collection</h2>
          <ul>
            <li><a href="/philosophers/">Philosophers</a></li>
            <li><a href="/ideas/">Ideas</a></li>
            <li><a href="/library/">Library</a></li>
            <li><a href="/search/" onClick={(event) => { event.preventDefault(); requestGlobalSearchOpen(event.currentTarget); }}>Search the archive</a></li>
          </ul>
        </nav>

        <nav className="site-footer__navigation" aria-label="About Aporia">
          <h2>About Aporia</h2>
          <ul>
            {aboutLinks.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}
          </ul>
        </nav>
      </div>

      <section className="site-footer__collection page-frame" aria-label="Published collection overview" data-scroll-reveal>
        <p className="eyebrow">An evolving collection</p>
        <ul>
          <li><strong data-collection-count="philosopher">{collectionCounts.philosopher}</strong> Philosophers</li>
          <li><strong data-collection-count="idea">{collectionCounts.idea}</strong> Ideas</li>
          <li><strong data-collection-count="work">{collectionCounts.work}</strong> Works</li>
        </ul>
      </section>

      <section className="site-footer__attribution page-frame" aria-label="Artwork and attribution" data-scroll-reveal>
        <div>
          <p className="eyebrow">Artwork &amp; attribution</p>
          <p>Historical artwork, primary sources, and scholarly references are credited throughout the collection. Original Aporia illustrations accompany selected entries.</p>
        </div>
        <a href="/about/#sources-methodology">Editorial methodology <span aria-hidden="true">↗</span></a>
      </section>

      <div className="site-footer__bottom page-frame" data-scroll-reveal>
        <p className="site-footer__copyright">© {new Date().getFullYear()} Aporia · Original site content</p>
        <p>The pursuit continues.</p>
      </div>
    </footer>
  );
}

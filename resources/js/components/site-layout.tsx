import type { ReactNode } from 'react';

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/philosophers/', label: 'Philosophers' },
  { href: '/ideas/', label: 'Ideas' },
  { href: '/library/', label: 'Library' },
  { href: '/search/', label: 'Search' },
  { href: '/about/', label: 'About' },
];

type SiteLayoutProps = {
  children: ReactNode;
};

export default function SiteLayout({ children }: SiteLayoutProps) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header">
        <div className="masthead">
          <a className="wordmark" href="/" aria-label="Aporia home">
            <span className="wordmark__symbol" aria-hidden="true">
              Α
            </span>
            <span>APORIA</span>
          </a>
          <p className="masthead__tagline">The Pursuit of Understanding</p>
        </div>

        <nav className="main-navigation page-frame" aria-label="Main navigation">
          <ul>
            {navigation.map(({ href, label }) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main-content">{children}</main>

      <footer className="site-footer">
        <div className="site-footer__inner page-frame">
          <div className="site-footer__brand">
            <a className="wordmark wordmark--footer" href="/">
              APORIA
            </a>
            <p>The Pursuit of Understanding</p>
          </div>
          <p className="site-footer__credit">
            Artwork: Caspar David Friedrich, <em>Wanderer above the Sea of Fog</em>, c. 1818.{' '}
            <a
              href="https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg"
              target="_blank"
              rel="noopener noreferrer"
            >
              Wikimedia Commons
            </a>
            .
          </p>
          <a className="site-footer__approach" href="/about/">
            Editorial approach
          </a>
          <a className="site-footer__top" href="#main-content">
            Back to top
          </a>
        </div>
      </footer>
    </>
  );
}

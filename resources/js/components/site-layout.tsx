import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { EntryKind } from '../content/library';

import GlobalSearch, { GlobalSearchTrigger } from './global-search';

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/philosophers/', label: 'Philosophers' },
  { href: '/ideas/', label: 'Ideas' },
  { href: '/library/', label: 'Library' },
  { href: '/about/', label: 'About' },
];

type SiteLayoutProps = {
  children: ReactNode;
  path: string;
  directory: boolean;
  entryKind?: EntryKind;
};

export default function SiteLayout({ children, path, directory, entryKind }: SiteLayoutProps) {
  const headerRef = useRef<HTMLElement>(null);
  const compactRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const activePath = entryKind === 'philosopher' ? '/philosophers/' : entryKind === 'idea' ? '/ideas/' : entryKind === 'work' ? '/library/' : path;
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let beyond = false;
    let last = window.scrollY;
    let anchor = last;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      beyond = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      last = anchor = window.scrollY;
      setVisible(beyond);
      if (!beyond) setMenuOpen(false);
    }, { threshold: 0 });
    observer.observe(header);
    const scroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        if (beyond && !directory && !document.querySelector('.global-search-dialog[open]') && !compactRef.current?.contains(document.activeElement)) {
          if ((y - last) * (last - anchor) < 0) anchor = last;
          if (Math.abs(y - anchor) >= 16) {
            setVisible(y < anchor);
            if (y > anchor) setMenuOpen(false);
            anchor = y;
          }
        }
        last = y;
      });
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && beyond && !document.querySelector('.global-search-dialog[open]')) setVisible(true);
    };
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('keydown', keyboard);
    return () => { observer.disconnect(); window.removeEventListener('scroll', scroll); window.removeEventListener('keydown', keyboard); cancelAnimationFrame(frame); };
  }, [directory]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header" ref={headerRef}>
        <div className="masthead">
          <a className="wordmark" href="/" aria-label="Aporia home">
            <span className="wordmark__symbol" aria-hidden="true">
              Α
            </span>
            <span>APORIA</span>
          </a>
          <p className="masthead__tagline">The Pursuit of Understanding</p>
        </div>

        <div className="main-navigation">
          <div className="main-navigation__inner page-frame">
            <nav aria-label="Main navigation">
              <ul>
                {navigation.map(({ href, label }) => (
                  <li key={href}>
                    <a href={href} aria-current={activePath === href ? 'page' : undefined}>{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
            <GlobalSearchTrigger />
          </div>
        </div>
      </header>

      <div ref={compactRef} className="compact-header" data-visible={visible} inert={!visible} onKeyDown={(event) => { if (event.key === 'Escape' && menuOpen) { setMenuOpen(false); (event.currentTarget.querySelector('.compact-menu-toggle') as HTMLButtonElement | null)?.focus(); } }}>
        <div className="compact-header__inner page-frame">
          <a className="compact-header__brand" href="/" aria-label="Aporia home"><span aria-hidden="true">Α</span> APORIA</a>
          <nav className="compact-header__nav" aria-label="Compact navigation" data-open={menuOpen}>
            <ul>{navigation.map(({ href, label }) => <li key={href}><a href={href} aria-current={activePath === href ? 'page' : undefined}>{label}</a></li>)}</ul>
          </nav>
          <div className="compact-header__actions"><GlobalSearchTrigger /><button className="compact-menu-toggle" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? '×' : '☰'}</button></div>
        </div>
      </div>

      <GlobalSearch />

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

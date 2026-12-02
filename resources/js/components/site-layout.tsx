import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { EntryKind } from '../content/library';

import GlobalSearch, { GlobalSearchTrigger } from './global-search';
import SiteFooter from './site-footer';
import { startScrollReveal } from '../lib/scroll-reveal';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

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
  const spotlightRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const activePath = entryKind === 'philosopher' ? '/philosophers/' : entryKind === 'idea' ? '/ideas/' : entryKind === 'work' ? '/library/' : path;
  useEffect(() => {
    const header = headerRef.current;
    if (!header || typeof window.IntersectionObserver !== 'function') return;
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
  useClientLayoutEffect(() => {
    const main = document.getElementById('main-content');
    const footer = document.querySelector<HTMLElement>('.site-footer');
    if (!main || !footer) return;
    return startScrollReveal([main, footer]);
  }, []);
  useEffect(() => {
    const spotlight = spotlightRef.current;
    if (!spotlight) return;
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!pointer.matches || reducedMotion.matches) return;

    let animationFrame = 0;
    let clientX = 0;
    let clientY = 0;

    const reset = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      delete spotlight.dataset.active;
    };

    const update = () => {
      animationFrame = 0;
      if (document.visibilityState !== 'visible' || reducedMotion.matches) {
        reset();
        return;
      }

      spotlight.style.transform = `translate3d(${clientX}px, ${clientY}px, 0) translate(-50%, -50%)`;
      spotlight.dataset.active = 'true';
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || reducedMotion.matches) return;
      clientX = event.clientX;
      clientY = event.clientY;
      if (!animationFrame) animationFrame = window.requestAnimationFrame(update);
    };

    const onPointerOut = (event: PointerEvent) => {
      if (event.relatedTarget === null) reset();
    };

    const onMotionPreferenceChange = () => {
      if (document.visibilityState !== 'visible' || reducedMotion.matches) reset();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerout', onPointerOut, { passive: true });
    document.addEventListener('visibilitychange', onMotionPreferenceChange);
    reducedMotion.addEventListener('change', onMotionPreferenceChange);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('visibilitychange', onMotionPreferenceChange);
      reducedMotion.removeEventListener('change', onMotionPreferenceChange);
      reset();
    };
  }, []);
  return (
    <>
      <div className="site-cursor-spotlight" ref={spotlightRef} aria-hidden="true" />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header" id="site-top" ref={headerRef}>
        <div className="masthead">
          <a className="masthead__brand" href="/" aria-label="Aporia home">
            <img className="masthead__logo masthead__logo--primary" src="/brand/aporia-logo-primary.svg" alt="" width="380" height="88" />
            <span className="masthead__compact-lockup" aria-hidden="true">
              <img src="/brand/aporia-emblem.svg" alt="" width="100" height="100" />
              <span>APORIA</span>
            </span>
          </a>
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
          <a className="compact-header__brand" href="/" aria-label="Aporia home">
            <img src="/brand/aporia-emblem.svg" alt="" width="100" height="100" />
            <span>APORIA</span>
          </a>
          <nav className="compact-header__nav" aria-label="Compact navigation" data-open={menuOpen}>
            <ul>{navigation.map(({ href, label }) => <li key={href}><a href={href} aria-current={activePath === href ? 'page' : undefined}>{label}</a></li>)}</ul>
          </nav>
          <div className="compact-header__actions"><GlobalSearchTrigger /><button className="compact-menu-toggle" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? '×' : '☰'}</button></div>
        </div>
      </div>

      <GlobalSearch />

      <main id="main-content">{children}</main>

      <SiteFooter path={path} />
    </>
  );
}

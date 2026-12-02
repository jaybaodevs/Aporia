import { requestGlobalSearchOpen } from '../components/global-search';

export default function NotFoundPage() {
  return (
    <div className="not-found-page page-frame" data-scroll-reveal>
      <h1>Page not found</h1>
      <p className="eyebrow">Aporia / 404</p>
      <p>The page may have moved, or it may not be part of this library.</p>
      <div className="hero__actions">
        <a className="button-link" href="/search/" onClick={(event) => { event.preventDefault(); requestGlobalSearchOpen(); }}>
          Search the library
        </a>
        <a className="text-link" href="/">
          Return home
        </a>
      </div>
    </div>
  );
}

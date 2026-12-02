import { useEffect, useRef, useState } from 'react';
import type { FeaturedQuoteContent } from '../content/library';

export function quoteForMinute(quotes: FeaturedQuoteContent[], epochMilliseconds: number) {
  if (quotes.length === 0) return null;
  const ordered = [...quotes].sort((a, b) => a.slug.localeCompare(b.slug));
  const index = Math.floor(epochMilliseconds / 60_000) % ordered.length;
  return ordered[index];
}

function prepareArtwork(src: string): Promise<boolean> {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;

  if (typeof image.decode === 'function') {
    return image.decode().then(() => true, () => image.naturalWidth > 0);
  }
  if (image.complete) return Promise.resolve(image.naturalWidth > 0);

  return new Promise((resolve) => {
    image.addEventListener('load', () => resolve(image.naturalWidth > 0), { once: true });
    image.addEventListener('error', () => resolve(false), { once: true });
  });
}

export default function QuoteSpotlight({ quotes }: { quotes: FeaturedQuoteContent[] }) {
  const [quote, setQuote] = useState(quotes[0]);
  const [isFading, setIsFading] = useState(false);
  const activeQuoteRef = useRef(quotes[0]);
  const requestGenerationRef = useRef(0);
  const portraitRef = useRef<HTMLElement>(null);
  const portraitFrameRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (quotes.length < 2) return;
    let active = true;
    const nextQuote = quoteForMinute(quotes, Date.now()) ?? quotes[0];
    if (nextQuote.slug === activeQuoteRef.current.slug) return;
    const requestGeneration = ++requestGenerationRef.current;

    void prepareArtwork(nextQuote.artwork.src).then((prepared) => {
      if (!active || !prepared || requestGeneration !== requestGenerationRef.current) return;
      const currentQuote = quoteForMinute(quotes, Date.now()) ?? quotes[0];
      if (currentQuote.slug !== nextQuote.slug) return;
      activeQuoteRef.current = nextQuote;
      setQuote(nextQuote);
    });

    return () => { active = false; };
  }, [quotes]);

  useEffect(() => {
    const portrait = portraitRef.current;
    if (!portrait) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointer = window.matchMedia('(pointer: coarse)');
    if (reducedMotion.matches || coarsePointer.matches || !('IntersectionObserver' in window)) {
      portrait.dataset.artworkVisible = 'true';
      return;
    }

    let observer: IntersectionObserver | undefined;
    const reveal = () => {
      portrait.dataset.artworkVisible = 'true';
      observer?.disconnect();
    };
    const onMotionPreferenceChange = () => {
      if (reducedMotion.matches) reveal();
    };

    try {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      }, { threshold: 0.12 });
      document.documentElement.dataset.artworkRevealEnabled = 'true';
      observer.observe(portrait);
      reducedMotion.addEventListener('change', onMotionPreferenceChange);
    } catch {
      portrait.dataset.artworkVisible = 'true';
      observer?.disconnect();
      document.documentElement.removeAttribute('data-artwork-reveal-enabled');
    }

    return () => {
      observer?.disconnect();
      reducedMotion.removeEventListener('change', onMotionPreferenceChange);
      document.documentElement.removeAttribute('data-artwork-reveal-enabled');
    };
  }, []);

  useEffect(() => {
    const frame = portraitFrameRef.current;
    if (!frame) return;

    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!pointer.matches || reducedMotion.matches) return;

    let animationFrame = 0;
    let clientX = 0;
    let clientY = 0;

    const reset = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      frame.style.removeProperty('--portrait-tilt-x');
      frame.style.removeProperty('--portrait-tilt-y');
      delete frame.dataset.pointerTilt;
    };

    const update = () => {
      animationFrame = 0;
      if (document.visibilityState !== 'visible' || reducedMotion.matches) {
        reset();
        return;
      }

      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.min(1, Math.max(-1, ((clientX - rect.left) / rect.width) * 2 - 1));
      const y = Math.min(1, Math.max(-1, ((clientY - rect.top) / rect.height) * 2 - 1));
      frame.style.setProperty('--portrait-tilt-x', `${(-y * 1.5).toFixed(2)}deg`);
      frame.style.setProperty('--portrait-tilt-y', `${(x * 1.5).toFixed(2)}deg`);
      frame.dataset.pointerTilt = 'true';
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

    frame.addEventListener('pointermove', onPointerMove);
    frame.addEventListener('pointerleave', reset);
    document.addEventListener('visibilitychange', onMotionPreferenceChange);
    reducedMotion.addEventListener('change', onMotionPreferenceChange);

    return () => {
      frame.removeEventListener('pointermove', onPointerMove);
      frame.removeEventListener('pointerleave', reset);
      document.removeEventListener('visibilitychange', onMotionPreferenceChange);
      reducedMotion.removeEventListener('change', onMotionPreferenceChange);
      reset();
    };
  }, []);
  useEffect(() => {
    if (quotes.length < 2) return;
    let swapTimeout: number | undefined;
    let interval: number | undefined;
    let active = true;
    let preparing = false;
    const update = () => {
      const nextQuote = quoteForMinute(quotes, Date.now()) ?? quotes[0];
      if (preparing || nextQuote.slug === activeQuoteRef.current.slug) return;
      preparing = true;
      const requestGeneration = ++requestGenerationRef.current;
      void prepareArtwork(nextQuote.artwork.src).then((prepared) => {
        if (!active || requestGeneration !== requestGenerationRef.current) return;
        const currentQuote = quoteForMinute(quotes, Date.now()) ?? quotes[0];
        if (!prepared) {
          preparing = false;
          return;
        }
        if (currentQuote.slug !== nextQuote.slug) {
          preparing = false;
          update();
          return;
        }
        setIsFading(true);
        swapTimeout = window.setTimeout(() => {
          const currentQuote = quoteForMinute(quotes, Date.now()) ?? quotes[0];
          if (!active || requestGeneration !== requestGenerationRef.current || currentQuote.slug !== nextQuote.slug) {
            setIsFading(false);
            preparing = false;
            update();
            return;
          }
          activeQuoteRef.current = nextQuote;
          setQuote(nextQuote);
          setIsFading(false);
          preparing = false;
        }, 180);
      });
    };
    const timeout = window.setTimeout(() => {
      update();
      interval = window.setInterval(update, 60_000);
    }, 60_000 - (Date.now() % 60_000));
    return () => {
      active = false;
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
        <figure className="quote-spotlight__portrait" ref={portraitRef} data-artwork-visible="false">
          <div className="quote-spotlight__portrait-frame" ref={portraitFrameRef}>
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

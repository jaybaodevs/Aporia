const targetSelector = '[data-scroll-reveal]';
const keyAttribute = 'data-scroll-reveal-key';
const revealedState = 'revealed';

function elementsIn(scope: HTMLElement): Element[] {
  const elements = Array.from(scope.querySelectorAll(targetSelector));
  if (scope.matches(targetSelector)) elements.unshift(scope);
  return elements;
}

export function startScrollReveal(scopes: HTMLElement[]): () => void {
  if (scopes.length === 0 || typeof window.IntersectionObserver !== 'function') return () => {};

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const initialized = new WeakSet<Element>();
  const revealedKeys = new Set<string>();
  const delayTimers = new Set<number>();
  let disposed = false;
  let observer: IntersectionObserver;

  const remember = (element: Element) => {
    const key = element.getAttribute(keyAttribute);
    if (key) revealedKeys.add(key);
  };

  const reveal = (element: Element, delay = 0, immediate = false) => {
    if (element.getAttribute('data-scroll-reveal-state') === revealedState) return;
    element.setAttribute('data-scroll-reveal-state', revealedState);
    observer.unobserve(element);
    remember(element);

    if (immediate) element.setAttribute('data-scroll-reveal-instant', 'true');
    if (delay > 0) (element as HTMLElement).style.setProperty('--scroll-reveal-delay', `${delay}ms`);
    if (immediate || delay === 0) return;

    const timer = window.setTimeout(() => {
      (element as HTMLElement).style.removeProperty('--scroll-reveal-delay');
      delayTimers.delete(timer);
    }, 900 + delay);
    delayTimers.add(timer);
  };

  const revealBatch = (elements: Element[]) => {
    const groups = new Map<Element, Element[]>();
    for (const element of elements) {
      if (!element.hasAttribute('data-scroll-reveal-stagger')) continue;
      const group = element.closest('[data-scroll-reveal-group]') ?? element.parentElement ?? element;
      const members = groups.get(group) ?? [];
      members.push(element);
      groups.set(group, members);
    }

    const delays = new Map<Element, number>();
    for (const members of groups.values()) {
      members.sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
      members.forEach((element, index) => delays.set(element, Math.min(index * 100, 300)));
    }

    elements.forEach((element) => reveal(element, delays.get(element) ?? 0));
  };

  try {
    observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target);
      revealBatch(visible);
    }, { threshold: 0, rootMargin: '0px' });
  } catch {
    return () => {};
  }

  const hashTarget = () => {
    if (!window.location.hash) return null;
    try {
      return document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    } catch {
      return null;
    }
  };

  const isInitiallyVisible = (element: Element) => {
    const rect = element.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  };

  const initialize = (element: Element) => {
    if (disposed || initialized.has(element)) return;
    initialized.add(element);

    const key = element.getAttribute(keyAttribute);
    if (element.getAttribute('data-scroll-reveal-state') === revealedState || (key && revealedKeys.has(key))) {
      reveal(element, 0, true);
      return;
    }

    const destination = hashTarget();
    if (
      reducedMotion.matches ||
      (destination && (element === destination || element.contains(destination))) ||
      isInitiallyVisible(element)
    ) {
      reveal(element, 0, true);
      return;
    }

    element.setAttribute('data-scroll-reveal-state', 'pending');
    observer.observe(element);
  };

  const initializeAll = () => {
    scopes.flatMap(elementsIn).forEach(initialize);
  };

  const activate = () => {
    if (disposed || reducedMotion.matches) return;
    initializeAll();
    root.dataset.scrollRevealReady = 'true';
  };

  const revealAll = () => {
    root.removeAttribute('data-scroll-reveal-ready');
    scopes.flatMap(elementsIn).forEach((element) => reveal(element, 0, true));
  };

  const onFocusIn = (event: FocusEvent) => {
    if (!(event.target instanceof Element)) return;
    let target = event.target.closest(targetSelector);
    while (target && scopes.some((scope) => scope.contains(target))) {
      reveal(target, 0, true);
      target = target.parentElement?.closest(targetSelector) ?? null;
    }
  };

  const revealHashDestination = () => {
    const destination = hashTarget();
    if (!destination) return;
    let target: Element | null = destination.closest(targetSelector);
    while (target && scopes.some((scope) => scope.contains(target))) {
      reveal(target, 0, true);
      target = target.parentElement?.closest(targetSelector) ?? null;
    }
  };

  const mutationObserver = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches(targetSelector)) initialize(node);
        node.querySelectorAll(targetSelector).forEach(initialize);
      }
    }
  });
  const onMotionPreferenceChange = () => {
    if (reducedMotion.matches) revealAll();
    else activate();
  };

  scopes.forEach((scope) => mutationObserver.observe(scope, { childList: true, subtree: true }));
  document.addEventListener('focusin', onFocusIn);
  window.addEventListener('hashchange', revealHashDestination);
  reducedMotion.addEventListener('change', onMotionPreferenceChange);

  if (reducedMotion.matches) revealAll();
  else activate();

  return () => {
    disposed = true;
    observer.disconnect();
    mutationObserver.disconnect();
    document.removeEventListener('focusin', onFocusIn);
    window.removeEventListener('hashchange', revealHashDestination);
    reducedMotion.removeEventListener('change', onMotionPreferenceChange);
    delayTimers.forEach(window.clearTimeout);
    delayTimers.clear();
    root.removeAttribute('data-scroll-reveal-ready');
    scopes.flatMap(elementsIn).forEach((element) => {
      element.removeAttribute('data-scroll-reveal-state');
      element.removeAttribute('data-scroll-reveal-instant');
      (element as HTMLElement).style.removeProperty('--scroll-reveal-delay');
    });
  };
}

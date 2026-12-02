const minimumDisplayMs = 800;
const maximumDisplayMs = 2500;

function waitForDocumentParsing(): Promise<void> {
  if (document.readyState !== 'loading') return Promise.resolve();
  return new Promise((resolve) => {
    document.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
  });
}

function firstVisibleEagerImage(): HTMLImageElement | undefined {
  return Array.from(document.querySelectorAll<HTMLImageElement>('#app img')).find((image) => {
    if (image.loading === 'lazy' || !image.alt.trim()) return false;
    const rect = image.getBoundingClientRect();
    return rect.width > 0
      && rect.height > 0
      && rect.bottom > 0
      && rect.top < window.innerHeight
      && rect.right > 0
      && rect.left < window.innerWidth;
  });
}

async function waitForVisibleImage(): Promise<void> {
  const image = firstVisibleEagerImage();
  if (!image) return;

  if (!image.complete) {
    await new Promise<void>((resolve) => {
      const finish = () => resolve();
      image.addEventListener('load', finish, { once: true });
      image.addEventListener('error', finish, { once: true });
      if (image.complete) finish();
    });
  }

  try {
    await image.decode();
  } catch {
    // A missing or invalid image should not keep the library behind the launch screen.
  }
}

export function startLaunchScreen(): void {
  const root = document.documentElement;
  if (!root.hasAttribute('data-launch-active')) return;

  const screen = document.getElementById('site-launch-screen');
  const app = document.getElementById('app');
  if (!screen || !app) {
    root.removeAttribute('data-launch-active');
    app?.removeAttribute('inert');
    app?.removeAttribute('aria-hidden');
    return;
  }

  const startedAt = Number(root.dataset.launchStartedAt);
  const elapsed = Number.isFinite(startedAt) ? Math.max(0, performance.now() - startedAt) : 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const exitDuration = reducedMotion ? 0 : 220;
  let dismissed = false;
  let maximumTimer = 0;

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    window.clearTimeout(maximumTimer);
    screen.setAttribute('aria-hidden', 'true');
    app.removeAttribute('inert');
    app.removeAttribute('aria-hidden');
    root.removeAttribute('data-launch-active');
  };

  maximumTimer = window.setTimeout(dismiss, Math.max(0, maximumDisplayMs - elapsed - exitDuration));
  const minimumWait = reducedMotion ? 0 : Math.max(0, minimumDisplayMs - elapsed);
  const minimumTimer = new Promise<void>((resolve) => window.setTimeout(resolve, minimumWait));

  void Promise.all([waitForDocumentParsing(), waitForVisibleImage(), minimumTimer]).then(dismiss, dismiss);
}

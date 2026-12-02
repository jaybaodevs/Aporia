import { expect, test } from '@playwright/test';

test('fine pointer movement lights only the hero artwork without changing page geometry', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 3000 });

  const artwork = page.locator('.hero__artwork');
  const bounds = await artwork.boundingBox();
  expect(bounds).not.toBeNull();
  const before = await artwork.boundingBox();
  await page.mouse.move(bounds!.x + bounds!.width * 0.78, bounds!.y + bounds!.height * 0.32);

  await expect(artwork).toHaveAttribute('data-spotlight-active', 'true');
  const coordinates = await artwork.evaluate((element) => ({
    x: element.style.getPropertyValue('--spotlight-x'),
    y: element.style.getPropertyValue('--spotlight-y'),
  }));
  expect(coordinates.x).not.toBe('');
  expect(coordinates.y).not.toBe('');
  expect(await artwork.boundingBox()).toEqual(before);
  expect(await page.locator('.hero__copy').evaluate((element) => element.getAttribute('style'))).toBeNull();
});

test('fine pointer tilt stays within 1.5 degrees and resets without moving the quote copy', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 3000 });
  const frame = page.locator('.quote-spotlight__portrait-frame');
  await frame.scrollIntoViewIfNeeded();
  const bounds = await frame.boundingBox();
  expect(bounds).not.toBeNull();
  const quoteCopy = page.locator('.quote-spotlight__content');
  const quoteCopyBefore = await quoteCopy.boundingBox();

  await page.mouse.move(bounds!.x + bounds!.width * 0.92, bounds!.y + bounds!.height * 0.08);
  await expect(frame).toHaveAttribute('data-pointer-tilt', 'true');
  const tilt = await frame.evaluate((element) => ({
    x: Number.parseFloat(element.style.getPropertyValue('--portrait-tilt-x')),
    y: Number.parseFloat(element.style.getPropertyValue('--portrait-tilt-y')),
  }));
  expect(Math.abs(tilt.x)).toBeLessThanOrEqual(1.5);
  expect(Math.abs(tilt.y)).toBeLessThanOrEqual(1.5);
  expect(await quoteCopy.boundingBox()).toEqual(quoteCopyBefore);

  await page.mouse.move(bounds!.x - 24, bounds!.y - 24);
  await expect(frame).not.toHaveAttribute('data-pointer-tilt', 'true');
  const reset = await frame.evaluate((element) => [
    element.style.getPropertyValue('--portrait-tilt-x'),
    element.style.getPropertyValue('--portrait-tilt-y'),
  ]);
  expect(reset).toEqual(['', '']);
});

test('only portrait artwork reveals once at intersection while quote text stays visible and still', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#site-launch-screen')).toBeHidden({ timeout: 3000 });
  await page.evaluate(() => window.scrollTo(0, 0));

  const portrait = page.locator('.quote-spotlight__portrait');
  const frame = page.locator('.quote-spotlight__portrait-frame');
  const quote = page.locator('.quote-spotlight blockquote');
  const context = page.locator('.quote-spotlight__context');
  await expect(page.locator('html')).toHaveAttribute('data-artwork-reveal-enabled', 'true');
  await expect(portrait).toHaveAttribute('data-artwork-visible', 'false');
  await expect(quote).toBeVisible();
  await expect(context).toBeVisible();

  await frame.scrollIntoViewIfNeeded();
  await expect(portrait).toHaveAttribute('data-artwork-visible', 'true');
  await page.evaluate(() => window.scrollTo(0, 0));
  await frame.scrollIntoViewIfNeeded();
  await expect(portrait).toHaveAttribute('data-artwork-visible', 'true');
  expect(await quote.evaluate((element) => getComputedStyle(element).transform)).toBe('none');
  expect(await context.evaluate((element) => getComputedStyle(element).transform)).toBe('none');
});

test('keeps the current quote paired with its portrait while the next portrait loads', async ({ page }) => {
  await page.addInitScript(() => {
    Date.now = () => 0;
    sessionStorage.setItem('aporia:launch-screen-seen', 'true');
  });

  let releaseImage!: () => void;
  let signalImageRequest!: () => void;
  const imageMayLoad = new Promise<void>((resolve) => { releaseImage = resolve; });
  const imageRequestStarted = new Promise<void>((resolve) => { signalImageRequest = resolve; });
  await page.route('**/*Socrates*', async (route) => route.fulfill({
    status: 200,
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2" fill="#eae3d5"/></svg>',
  }));
  await page.route('**/*Aristotle*', async (route) => {
    signalImageRequest();
    await imageMayLoad;
    await route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2" fill="#bba17a"/></svg>',
    });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const quote = page.locator('.quote-spotlight blockquote');
  const portrait = page.locator('.quote-spotlight__portrait');
  const image = portrait.locator('img');
  await portrait.scrollIntoViewIfNeeded();
  await imageRequestStarted;

  await expect(quote).toContainText('The unexamined life is not worth living.');
  await expect(image).toHaveAttribute('alt', /Socrates/);

  releaseImage();
  await expect(quote).toContainText('Happiness is a kind of Working.');
  await expect(image).toHaveAttribute('alt', /Aristotle/);
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
});

test('keeps the current quote and portrait paired if the next artwork fails', async ({ page }) => {
  await page.addInitScript(() => {
    Date.now = () => 0;
    sessionStorage.setItem('aporia:launch-screen-seen', 'true');
  });

  let signalImageRequest!: () => void;
  const imageRequestStarted = new Promise<void>((resolve) => { signalImageRequest = resolve; });
  await page.route('**/*Socrates*', async (route) => route.fulfill({
    status: 200,
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2" fill="#eae3d5"/></svg>',
  }));
  await page.route('**/*Aristotle*', async (route) => {
    signalImageRequest();
    await route.fulfill({ status: 404, body: '' });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const quote = page.locator('.quote-spotlight blockquote');
  const portrait = page.locator('.quote-spotlight__portrait');
  const image = portrait.locator('img');
  await portrait.scrollIntoViewIfNeeded();
  await imageRequestStarted;
  await page.waitForTimeout(100);

  await expect(quote).toContainText('The unexamined life is not worth living.');
  await expect(image).toHaveAttribute('alt', /Socrates/);
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
});

test('does not let a delayed earlier quote overwrite the current minute', async ({ page }) => {
  await page.addInitScript(() => {
    let now = 50_000;
    Date.now = () => now;
    sessionStorage.setItem('aporia:launch-screen-seen', 'true');
  });

  let releaseAristotle!: () => void;
  let signalAristotle!: () => void;
  let signalAugustine!: () => void;
  const aristotleMayLoad = new Promise<void>((resolve) => { releaseAristotle = resolve; });
  const aristotleRequested = new Promise<void>((resolve) => { signalAristotle = resolve; });
  const augustineRequested = new Promise<void>((resolve) => { signalAugustine = resolve; });
  const image = (fill: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2" fill="${fill}"/></svg>`;

  await page.route('**/*Socrates*', (route) => route.fulfill({ status: 200, contentType: 'image/svg+xml', body: image('#eae3d5') }));
  await page.route('**/*Aristotle*', async (route) => {
    signalAristotle();
    await aristotleMayLoad;
    await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: image('#bba17a') });
  });
  await page.route('**/*Augustine*', async (route) => {
    signalAugustine();
    await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: image('#151412') });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const portrait = page.locator('.quote-spotlight__portrait');
  const quote = page.locator('.quote-spotlight blockquote');
  const portraitImage = portrait.locator('img');
  await portrait.scrollIntoViewIfNeeded();
  await aristotleRequested;

  await page.evaluate(() => { Date.now = () => 60_000; });
  await augustineRequested;
  await expect(quote).toContainText('Our heart is restless, until it repose in Thee.', { timeout: 3000 });
  await expect(portraitImage).toHaveAttribute('alt', /Augustine/);

  releaseAristotle();
  await expect(quote).toContainText('Our heart is restless, until it repose in Thee.');
  await expect(portraitImage).toHaveAttribute('alt', /Augustine/);
});

test('reduced motion and touch input keep spotlight and tilt inactive with artwork visible', async ({ browser }) => {
  const reducedContext = await browser.newContext({ reducedMotion: 'reduce' });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.goto('/');
  const reducedArtwork = reducedPage.locator('.hero__artwork');
  await reducedPage.mouse.move(120, 140);
  await expect(reducedArtwork).not.toHaveAttribute('data-spotlight-active', 'true');
  const reducedFrame = reducedPage.locator('.quote-spotlight__portrait-frame');
  await reducedFrame.scrollIntoViewIfNeeded();
  await expect(reducedPage.locator('.quote-spotlight__portrait')).toHaveAttribute('data-artwork-visible', 'true');
  await reducedPage.mouse.move((await reducedFrame.boundingBox())!.x + 20, (await reducedFrame.boundingBox())!.y + 20);
  await expect(reducedFrame).not.toHaveAttribute('data-pointer-tilt', 'true');
  await reducedContext.close();

  const touchContext = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
  const touchPage = await touchContext.newPage();
  await touchPage.goto('/');
  await expect(touchPage.locator('#site-launch-screen')).toBeHidden({ timeout: 3000 });
  expect(await touchPage.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
  const touchPortrait = touchPage.locator('.quote-spotlight__portrait');
  const touchPortraitFrame = touchPage.locator('.quote-spotlight__portrait-frame');
  await expect(touchPortrait).toHaveAttribute('data-artwork-visible', 'true');
  expect(await touchPortraitFrame.evaluate((frame) => getComputedStyle(frame).opacity)).toBe('1');
  await touchPage.locator('.hero__artwork').evaluate((element) => {
    element.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'touch', clientX: 50, clientY: 50 }));
  });
  await expect(touchPage.locator('.hero__artwork')).not.toHaveAttribute('data-spotlight-active', 'true');
  await touchContext.close();
});

test('the homepage fits target viewport widths and remains readable without JavaScript', async ({ browser, page }) => {
  await page.goto('/');
  for (const width of [1440, 1024, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(dimensions.document, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
  }

  const noJsContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const noJsPage = await noJsContext.newPage();
  await noJsPage.goto('/');
  await expect(noJsPage.locator('.quote-spotlight__portrait img')).toBeVisible();
  await expect(noJsPage.locator('.quote-spotlight blockquote')).toBeVisible();
  await expect(noJsPage.locator('.quote-spotlight__context')).toBeVisible();
  await noJsContext.close();
});

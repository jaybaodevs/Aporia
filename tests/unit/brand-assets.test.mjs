import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const brandDirectory = new URL('../../public/brand/', import.meta.url);
const logoFiles = [
  'aporia-logo-primary.svg',
  'aporia-logo-horizontal.svg',
  'aporia-emblem.svg',
  'aporia-favicon.svg',
];

test('provides transparent vector Aporia logo variations in the approved palette', async () => {
  for (const file of logoFiles) {
    const svg = await readFile(new URL(file, brandDirectory), 'utf8');
    assert.match(svg, /<svg\b[^>]*viewBox=/i, `${file} should be a scalable SVG`);
    assert.doesNotMatch(svg, /<image\b|data:image\//i, `${file} must use vector artwork, not an embedded raster`);
    assert.doesNotMatch(svg, /<linearGradient\b|<radialGradient\b|<filter\b/i, `${file} should avoid raster-like effects`);
    assert.doesNotMatch(svg, /<rect\b[^>]*fill=["'](?:#(?:151412|bba17a|eae3d5)|(?:black|white))["']/i, `${file} should have a transparent background`);
    assert.match(svg, /#BBA17A/i, `${file} should use antique gold`);
  }
});

test('keeps the favicon simple enough to work without wordmark text', async () => {
  const favicon = await readFile(new URL('aporia-favicon.svg', brandDirectory), 'utf8');
  assert.doesNotMatch(favicon, /<text\b/i);
  assert.match(favicon, /<path\b/i);
});

test('points the browser favicon to the simplified brand emblem', async () => {
  const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8');
  assert.match(html, /<link\s+rel="icon"\s+type="image\/svg\+xml"\s+href="\/brand\/aporia-favicon\.svg"\s*\/>/i);
});

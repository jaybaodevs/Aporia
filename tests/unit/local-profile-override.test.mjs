import assert from 'node:assert/strict';
import test from 'node:test';
import { createLocalProfileOverride, localProfileHref } from '../../scripts/local-profile-override.mjs';

test('maps a philosopher profile payload to the normal local profile route', () => {
  const payload = {
    title: 'Friedrich Nietzsche',
    summary: 'A sourced profile.',
    lifespan: '1844–1900',
    artwork: { kind: 'portrait', src: '/portrait.jpg', alt: 'Portrait.' },
    sections: [{ heading: 'Life', paragraphs: ['A paragraph.'] }],
    sources: [{ label: 'A source', href: 'https://example.org/source' }],
    timeline: [{ date: '1844', datePrecision: 'exact', description: 'Born.', citations: [] }],
  };

  assert.deepEqual(createLocalProfileOverride({ kind: 'philosopher', slug: 'friedrich-nietzsche', payload }), {
    ...payload,
    kind: 'philosopher',
    slug: 'friedrich-nietzsche',
  });
  assert.equal(localProfileHref('friedrich-nietzsche'), '/philosophers/friedrich-nietzsche/');
});

test('refuses non-philosopher or malformed profile entries', () => {
  assert.throws(() => createLocalProfileOverride({ kind: 'idea', slug: 'a', payload: {} }), /philosopher entry/);
  assert.throws(() => createLocalProfileOverride({ kind: 'philosopher', slug: '../bad', payload: {} }), /valid slug/);
  assert.throws(() => createLocalProfileOverride({ kind: 'philosopher', slug: 'nietzsche', payload: null }), /payload/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCitationLocator } from '../../resources/js/content/citation-presentation.mjs';

test('renders scholarly section locators in readable words', () => {
  assert.equal(formatCitationLocator('§§1, 6.1'), 'sections 1, 6.1');
  assert.equal(formatCitationLocator('§4–5'), 'section 4–5');
  assert.equal(formatCitationLocator('Book IV, chapters 1–3'), 'Book IV, chapters 1–3');
});

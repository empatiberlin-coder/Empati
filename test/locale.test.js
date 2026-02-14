const test = require('node:test');
const assert = require('node:assert/strict');

const { getArchetypeCopy, getLanguageOrDefault } = require('../src/lib/locale');

test('fallback language resolves to english', () => {
  assert.equal(getLanguageOrDefault('fr'), 'en');
});

test('falls back to english archetype content when language is unsupported', () => {
  const copy = getArchetypeCopy('persona', 'fr');
  assert.equal(copy.name, 'Persona');
});

test('returns german archetype content when available', () => {
  const copy = getArchetypeCopy('shadow', 'de');
  assert.equal(copy.name, 'Schatten');
});

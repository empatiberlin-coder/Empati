const test = require('node:test');
const assert = require('node:assert/strict');

const { calculateCompatibilityScore } = require('../src/services/match.service');

test('calculateCompatibilityScore returns matrix score in 0-100 range', () => {
  const score = calculateCompatibilityScore('explorer', 'sage');
  assert.equal(score, 82);
});

test('calculateCompatibilityScore returns 0 when archetypes are missing', () => {
  assert.equal(calculateCompatibilityScore('', 'sage'), 0);
  assert.equal(calculateCompatibilityScore('lover', undefined), 0);
});

test('calculateCompatibilityScore returns fallback score for unknown keys', () => {
  assert.equal(calculateCompatibilityScore('unknown', 'unknown2'), 50);
});

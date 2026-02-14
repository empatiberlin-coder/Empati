const test = require('node:test');
const assert = require('node:assert/strict');

const { calculateArchetype } = require('../src/services/archetype.service');

test('calculateArchetype returns dominant key and score', () => {
  const result = calculateArchetype([5, 1, 2, 3, 4, 1, 5, 1]);

  assert.equal(result.key, 'lover');
  assert.equal(result.score, 10);
});

test('calculateArchetype throws on invalid answers', () => {
  assert.throws(() => calculateArchetype([]), /answers must be a non-empty number array/);
  assert.throws(() => calculateArchetype([1, '2']), /answers must contain only numbers/);
});

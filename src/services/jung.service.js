const { ARCHETYPE_KEYS } = require('../constants/archetypes');

function validateAnswers(answers) {
  if (!Array.isArray(answers) || answers.length === 0) {
    const error = new Error('answers must be a non-empty array');
    error.statusCode = 400;
    throw error;
  }

  if (answers.some((value) => !Number.isFinite(value))) {
    const error = new Error('answers must contain only numbers');
    error.statusCode = 400;
    throw error;
  }
}

function normalizePercent(value, max) {
  if (max <= 0) {
    return 50;
  }

  return Math.max(0, Math.min(100, Math.round((value / max) * 100)));
}

function derivePersonalityDimensions(answers) {
  validateAnswers(answers);

  const totals = { openness: 0, emotionalDepth: 0, socialEnergy: 0, stability: 0 };
  const counts = { openness: 0, emotionalDepth: 0, socialEnergy: 0, stability: 0 };
  const keys = Object.keys(totals);

  answers.forEach((answer, index) => {
    const key = keys[index % keys.length];
    totals[key] += Number(answer);
    counts[key] += 1;
  });

  return {
    openness: normalizePercent(totals.openness, counts.openness * 5),
    emotionalDepth: normalizePercent(totals.emotionalDepth, counts.emotionalDepth * 5),
    socialEnergy: normalizePercent(totals.socialEnergy, counts.socialEnergy * 5),
    stability: normalizePercent(totals.stability, counts.stability * 5)
  };
}

function getDominantArchetype(answers) {
  validateAnswers(answers);
  const scores = ARCHETYPE_KEYS.reduce((acc, key) => ({ ...acc, [key]: 0 }), {});

  answers.forEach((answer, index) => {
    const archetypeKey = ARCHETYPE_KEYS[index % ARCHETYPE_KEYS.length];
    scores[archetypeKey] += Number(answer);
  });

  return ARCHETYPE_KEYS.reduce((currentDominant, candidate) =>
    scores[candidate] > scores[currentDominant] ? candidate : currentDominant
  , ARCHETYPE_KEYS[0]);
}

module.exports = {
  getDominantArchetype,
  derivePersonalityDimensions
};

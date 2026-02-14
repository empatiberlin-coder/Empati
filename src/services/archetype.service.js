const ARCHETYPES = ['lover', 'explorer', 'hero', 'sage', 'ruler', 'magician'];

function validateAnswers(answers) {
  if (!Array.isArray(answers) || answers.length === 0) {
    const error = new Error('answers must be a non-empty number array');
    error.statusCode = 400;
    throw error;
  }

  if (!answers.every((value) => Number.isFinite(value))) {
    const error = new Error('answers must contain only numbers');
    error.statusCode = 400;
    throw error;
  }
}

function calculateArchetype(answers) {
  validateAnswers(answers);

  const scores = ARCHETYPES.reduce((acc, key) => {
    acc[key] = 0;
    return acc;
  }, {});

  answers.forEach((answer, index) => {
    const key = ARCHETYPES[index % ARCHETYPES.length];
    scores[key] += Number(answer);
  });

  let bestKey = ARCHETYPES[0];
  let bestScore = scores[bestKey];

  ARCHETYPES.slice(1).forEach((key) => {
    if (scores[key] > bestScore) {
      bestKey = key;
      bestScore = scores[key];
    }
  });

  return {
    key: bestKey,
    score: Math.max(0, Math.round(bestScore))
  };
}

module.exports = {
  ARCHETYPES,
  calculateArchetype
};

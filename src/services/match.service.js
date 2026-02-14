const ARCHETYPE_COMPATIBILITY = {
  lover: { lover: 88, explorer: 76, hero: 72, sage: 79, ruler: 70, magician: 84 },
  explorer: { lover: 76, explorer: 86, hero: 81, sage: 82, ruler: 68, magician: 80 },
  hero: { lover: 72, explorer: 81, hero: 85, sage: 77, ruler: 83, magician: 74 },
  sage: { lover: 79, explorer: 82, hero: 77, sage: 90, ruler: 75, magician: 88 },
  ruler: { lover: 70, explorer: 68, hero: 83, sage: 75, ruler: 87, magician: 73 },
  magician: { lover: 84, explorer: 80, hero: 74, sage: 88, ruler: 73, magician: 89 }
};

function clampScore(score) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function calculateCompatibilityScore(archetypeKey1, archetypeKey2) {
  if (!archetypeKey1 || !archetypeKey2) {
    return 0;
  }

  const direct = ARCHETYPE_COMPATIBILITY[archetypeKey1]?.[archetypeKey2];
  const reverse = ARCHETYPE_COMPATIBILITY[archetypeKey2]?.[archetypeKey1];
  const score = direct ?? reverse ?? 50;

  return clampScore(score);
}

module.exports = {
  ARCHETYPE_COMPATIBILITY,
  calculateCompatibilityScore
};

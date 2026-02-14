const config = require('../config');
const { getLanguageOrDefault, getMatchTemplate } = require('./locale');

async function generateWithOpenAI({ prompt }) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.aiApiKey}`
    },
    body: JSON.stringify({
      model: config.aiModel,
      temperature: 0.7,
      messages: [
        { role: 'system', content: 'You are a concise dating compatibility copywriter.' },
        { role: 'user', content: prompt }
      ]
    })
  });

  if (!response.ok) {
    throw new Error('AI generation failed');
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim();
}

async function generateMatchExplanation(context) {
  const language = getLanguageOrDefault(context.language);

  const prompt = `Language: ${language}. Write one short explanation (max 25 words) for compatibility score ${context.score} between archetypes ${context.user1Archetype} and ${context.user2Archetype}. Mention complementarity of personality dimensions.`;

  if (config.aiApiKey) {
    try {
      const text = await generateWithOpenAI({ prompt });
      if (text) {
        return text;
      }
    } catch (error) {
      // fallback below
    }
  }

  return getMatchTemplate({
    language,
    archetype1: context.user1Archetype,
    archetype2: context.user2Archetype,
    score: context.score
  });
}

module.exports = {
  generateMatchExplanation
};

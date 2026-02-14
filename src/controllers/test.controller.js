const JungResult = require('../models/jung-result.model');
const User = require('../models/user.model');
const { getDominantArchetype, derivePersonalityDimensions } = require('../services/jung.service');
const { getArchetypeCopy, getLanguageOrDefault } = require('../lib/locale');

async function submitArchetypeTest(req, res, next) {
  try {
    const { answers, language } = req.body;

    const user = await User.findById(req.user.id).select('_id').lean();
    if (!user) {
      return res.status(404).json({ message: 'Anonymous user not found' });
    }

    const archetypeKey = getDominantArchetype(answers);
    const personalityDimensions = derivePersonalityDimensions(answers);
    const resolvedLanguage = getLanguageOrDefault(language);

    await JungResult.create({
      userId: user._id,
      archetypeKey,
      personalityDimensions,
      language: resolvedLanguage
    });

    const localizedArchetype = getArchetypeCopy(archetypeKey, resolvedLanguage);

    return res.status(200).json({
      archetype: {
        key: archetypeKey,
        name: localizedArchetype.name,
        description: localizedArchetype.shortDescription
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function getArchetypeDetail(req, res, next) {
  try {
    const latest = await JungResult.findOne({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
    if (!latest) {
      return res.status(404).json({ message: 'No archetype result found' });
    }

    const localizedArchetype = getArchetypeCopy(latest.archetypeKey, latest.language || req.user.language);

    return res.status(200).json({
      archetype: {
        key: latest.archetypeKey,
        name: localizedArchetype.name,
        description: localizedArchetype.longDescription
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  submitArchetypeTest,
  getArchetypeDetail
};

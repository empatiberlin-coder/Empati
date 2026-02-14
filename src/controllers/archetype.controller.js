const User = require('../models/user.model');
const { calculateArchetype } = require('../services/archetype.service');
const { getArchetypeCopy, getLanguageOrDefault } = require('../lib/locale');

async function submitArchetype(req, res, next) {
  try {
    const { answers } = req.body;
    const result = calculateArchetype(answers);

    const user = await User.findById(req.user.id).lean();
    if (!user) {
      return res.status(404).json({ message: 'Anonymous user not found' });
    }

    const now = new Date();

    await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          archetype: {
            key: result.key,
            score: result.score,
            updatedAt: now
          }
        }
      },
      { new: false }
    );

    const language = getLanguageOrDefault(user.language);
    const localized = getArchetypeCopy(result.key, language);

    return res.status(200).json({
      archetype: {
        key: result.key,
        name: localized.name,
        description: localized.shortDescription
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  submitArchetype
};

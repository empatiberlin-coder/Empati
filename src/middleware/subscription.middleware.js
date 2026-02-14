const User = require('../models/user.model');

async function requirePremium(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const user = await User.findById(req.user.id).select('plan premiumUntil').lean();

  if (!user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const stillPremium =
    user.plan === 'premium' &&
    user.premiumUntil &&
    new Date(user.premiumUntil).getTime() > Date.now();

  if (!stillPremium) {
    return res.status(402).json({ message: 'Premium access required' });
  }

  return next();
}

module.exports = {
  requirePremium
};

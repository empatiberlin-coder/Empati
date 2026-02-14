const User = require('../models/user.model');
const UserProfile = require('../models/user-profile.model');

async function requirePremium(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const [user, profile] = await Promise.all([
    User.findById(req.user.id).select('plan premiumUntil').lean(),
    UserProfile.findOne({ userId: req.user.id }).select('role subscription.status').lean()
  ]);

  if (!user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const hasLegacyPremium =
    user.plan === 'premium' &&
    user.premiumUntil &&
    new Date(user.premiumUntil).getTime() > Date.now();

  const hasProfilePremium =
    profile?.role === 'premium' &&
    ['active', 'trialing'].includes(profile?.subscription?.status);

  const stillPremium = hasLegacyPremium || hasProfilePremium;

  if (!stillPremium) {
    return res.status(402).json({ message: 'Premium access required' });
  }

  return next();
}

module.exports = {
  requirePremium
};

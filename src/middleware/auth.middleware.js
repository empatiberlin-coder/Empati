const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/user.model');
const UserProfile = require('../models/user-profile.model');

function getBearerToken(req) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }

  const token = header.slice(7).trim();
  return token || null;
}

function resolveRole(profileRole) {
  if (profileRole === 'premium') {
    return 'premium';
  }

  return 'free';
}

async function authenticate(req, res, next) {
  const token = getBearerToken(req);

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });

    if (!payload.sub) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const user = await User.findById(payload.sub).lean();

    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const profile = await UserProfile.findOne({ userId: user._id })
      .select('role')
      .lean();

    req.user = {
      id: String(user._id),
      anonId: user.anonId,
      language: user.language || 'en',
      role: resolveRole(profile?.role)
    };

    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

module.exports = {
  authenticate,
  getBearerToken,
  resolveRole
};

const mongoose = require('mongoose');
const User = require('../models/user.model');
const { calculateCompatibilityScore } = require('../services/match.service');

function ensureObjectId(value, fieldName) {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    const error = new Error(`${fieldName} must be a valid ObjectId`);
    error.statusCode = 400;
    throw error;
  }
}

async function getUserWithArchetype(userId, fieldName) {
  const user = await User.findById(userId).select('_id archetype').lean();

  if (!user) {
    const error = new Error(`${fieldName} not found`);
    error.statusCode = 404;
    throw error;
  }

  if (!user.archetype?.key) {
    const error = new Error(`${fieldName} has no archetype`);
    error.statusCode = 404;
    throw error;
  }

  return user;
}

async function getMatchScore(req, res, next) {
  try {
    const { user1Id, user2Id } = req.body;

    if (!user1Id || !user2Id) {
      return res.status(400).json({ message: 'user1Id and user2Id are required' });
    }

    ensureObjectId(user1Id, 'user1Id');
    ensureObjectId(user2Id, 'user2Id');

    const [user1, user2] = await Promise.all([
      getUserWithArchetype(user1Id, 'user1Id'),
      getUserWithArchetype(user2Id, 'user2Id')
    ]);

    const score = calculateCompatibilityScore(user1.archetype.key, user2.archetype.key);

    return res.status(200).json({ score });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getMatchScore
};

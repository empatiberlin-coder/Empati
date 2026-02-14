const { v4: uuidv4 } = require('uuid');
const User = require('../models/user.model');
const { signAnonymousToken } = require('../lib/token');
const config = require('../config');

const MAX_CREATE_RETRIES = 3;
const SUPPORTED_LANGUAGES = ['en', 'tr', 'de'];

function normalizeLanguage(language) {
  if (SUPPORTED_LANGUAGES.includes(language)) {
    return language;
  }

  return 'en';
}

function isDuplicateKeyError(error) {
  return error && error.code === 11000;
}

async function createAnonymousUser(language) {
  let attempts = 0;

  while (attempts < MAX_CREATE_RETRIES) {
    try {
      return await User.create({
        anonId: uuidv4(),
        language
      });
    } catch (error) {
      if (!isDuplicateKeyError(error)) {
        throw error;
      }

      attempts += 1;
    }
  }

  const creationError = new Error('Failed to create anonymous user');
  creationError.statusCode = 503;
  throw creationError;
}

async function createAnonymousSession(req, res, next) {
  try {
    const language = normalizeLanguage(req.body?.language);
    const user = await createAnonymousUser(language);
    const token = signAnonymousToken(user);

    return res.status(201).json({
      token,
      tokenType: 'Bearer',
      expiresIn: config.jwtExpiresIn,
      user: {
        id: user.id,
        anonId: user.anonId,
        language: user.language,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createAnonymousSession
};

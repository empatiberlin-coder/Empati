const jwt = require('jsonwebtoken');
const config = require('../config');

function signAnonymousToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      anonId: user.anonId,
      language: user.language
    },
    config.jwtSecret,
    {
      algorithm: 'HS256',
      expiresIn: config.jwtExpiresIn
    }
  );
}

module.exports = {
  signAnonymousToken
};

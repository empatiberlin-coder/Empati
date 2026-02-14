const config = require('../config');

const requestBucket = new Map();

function rateLimitVoiceSignal(req, res, next) {
  const key = req.user?.id || req.ip;
  const now = Date.now();
  const windowMs = 60_000;
  const limit = config.voiceSignalRateLimitPerMinute;

  const item = requestBucket.get(key) || { count: 0, windowStart: now };

  if (now - item.windowStart > windowMs) {
    item.count = 0;
    item.windowStart = now;
  }

  item.count += 1;
  requestBucket.set(key, item);

  if (item.count > limit) {
    return res.status(429).json({ message: 'Too many signaling requests' });
  }

  return next();
}

module.exports = {
  rateLimitVoiceSignal
};

const config = require('../config');
const VoiceRoom = require('../models/voice-room.model');
const { detectPiiHints } = require('../services/voice.service');

const abuseCounter = new Map();

async function detectVoiceAbuse(req, res, next) {
  const key = `${req.user?.id || 'unknown'}:${req.params.roomId || ''}`;
  const risky = detectPiiHints(req.body?.metadata);

  if (!risky) {
    return next();
  }

  const count = (abuseCounter.get(key) || 0) + 1;
  abuseCounter.set(key, count);

  if (req.params.roomId) {
    await VoiceRoom.findOneAndUpdate(
      { roomId: req.params.roomId },
      {
        $set: {
          'aiFlags.piiLeakHints': count,
          'aiFlags.highRisk': count >= config.voiceAbuseThreshold
        }
      }
    );
  }

  if (count >= config.voiceAbuseThreshold) {
    return res.status(429).json({ message: 'Potential PII leak detected in speech metadata' });
  }

  return next();
}

module.exports = {
  detectVoiceAbuse
};

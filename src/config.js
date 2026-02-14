require('dotenv').config();

const config = {
  port: Number(process.env.PORT || 3000),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/empati',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  aiApiKey: process.env.AI_API_KEY || '',
  aiModel: process.env.AI_MODEL || 'gpt-4o-mini',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  stripeSuccessUrl: process.env.STRIPE_SUCCESS_URL || 'http://localhost:3000/success',
  stripeCancelUrl: process.env.STRIPE_CANCEL_URL || 'http://localhost:3000/cancel',
  redisUrl: process.env.REDIS_URL || '',
  voiceSignalRateLimitPerMinute: Number(process.env.VOICE_SIGNAL_RATE_LIMIT_PER_MINUTE || 90),
  voiceAbuseThreshold: Number(process.env.VOICE_ABUSE_THRESHOLD || 3)
};

if (!config.jwtSecret) {
  throw new Error('JWT_SECRET is required');
}

module.exports = config;

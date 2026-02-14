const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { rateLimitVoiceSignal } = require('../middleware/rate-limit.middleware');
const { detectVoiceAbuse } = require('../middleware/abuse.middleware');
const { createOrJoinRoom, signal } = require('../controllers/voice.controller');

const router = Router();

router.post('/rooms/connect', authenticate, rateLimitVoiceSignal, createOrJoinRoom);
router.post('/signal/:roomId', authenticate, rateLimitVoiceSignal, detectVoiceAbuse, signal);

module.exports = router;

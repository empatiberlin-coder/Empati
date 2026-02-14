const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { requirePremium } = require('../middleware/subscription.middleware');
const { getMatchScore } = require('../controllers/match.controller');

const router = Router();

router.post('/score', authenticate, requirePremium, getMatchScore);

module.exports = router;

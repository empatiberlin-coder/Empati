const { Router } = require('express');
const { submitArchetypeTest, getArchetypeDetail } = require('../controllers/test.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requirePremium } = require('../middleware/subscription.middleware');

const router = Router();

router.post('/archetype', authenticate, submitArchetypeTest);
router.get('/archetype/detail', authenticate, requirePremium, getArchetypeDetail);

module.exports = router;

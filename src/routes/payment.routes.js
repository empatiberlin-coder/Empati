const express = require('express');
const { subscribe, stripeWebhook } = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/webhook', stripeWebhook);
router.post('/subscribe', authenticate, subscribe);

module.exports = router;

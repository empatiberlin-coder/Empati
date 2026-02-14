const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { submitArchetype } = require('../controllers/archetype.controller');

const router = Router();

router.post('/archetype', authenticate, submitArchetype);

module.exports = router;

const { Router } = require('express');
const { createAnonymousSession } = require('../controllers/auth.controller');

const router = Router();

router.post('/anonymous', createAnonymousSession);

module.exports = router;

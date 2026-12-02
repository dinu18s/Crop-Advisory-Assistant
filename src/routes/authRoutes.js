const express = require('express');
const router = express.Router();
const { register, login, getProfile, registerSchema, loginSchema } = require('../controllers/authController');
const { validateBody } = require('../middleware/validate');
const { authenticateToken } = require('../middleware/auth');

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.get('/me', authenticateToken, getProfile);

module.exports = router;

const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authLimiter, passwordResetLimiter } = require('../middleware/rateLimiter');

// Public routes (with rate limiting)
router.post('/register', authLimiter, AuthController.register);
router.post('/login', authLimiter, AuthController.login);
router.post('/forgot-password', passwordResetLimiter, AuthController.forgotPassword);
router.post('/reset-password', passwordResetLimiter, AuthController.resetPassword);

// 2FA routes
router.post('/2fa/verify', authLimiter, AuthController.verify2FA);

// Protected routes (require authentication)
router.post('/2fa/enable', authenticate, AuthController.enable2FA);
router.post('/2fa/disable', authenticate, AuthController.disable2FA);
router.put('/change-password', authenticate, AuthController.changePassword);
router.post('/refresh', AuthController.refreshToken);
router.post('/logout', authenticate, AuthController.logout);
router.get('/me', authenticate, AuthController.getCurrentUser);

module.exports = router;

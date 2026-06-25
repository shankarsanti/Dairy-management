const AuthService = require('../services/authService');
const { logger } = require('../config/database');

class AuthController {
  /**
   * Register a new user
   * POST /api/auth/register
   */
  static async register(req, res) {
    try {
      const { username, email, password, role, phoneNumber } = req.body;

      // Validation
      if (!username || !email || !password) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'Username, email, and password are required'
        });
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'Invalid email format'
        });
      }

      // Password strength validation
      if (password.length < 8) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'Password must be at least 8 characters long'
        });
      }

      const result = await AuthService.register({
        username,
        email,
        password,
        role,
        phoneNumber
      });

      res.status(201).json({
        message: 'User registered successfully',
        data: result
      });
    } catch (error) {
      logger.error('Register controller error:', error);
      
      if (error.message.includes('already exists') || error.message.includes('already taken')) {
        return res.status(409).json({ 
          error: 'Conflict',
          message: error.message
        });
      }

      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to register user'
      });
    }
  }

  /**
   * Login user
   * POST /api/auth/login
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'Email and password are required'
        });
      }

      const result = await AuthService.login(email, password);

      // If 2FA is required
      if (result.requires2FA) {
        return res.status(200).json({
          requires2FA: true,
          partialToken: result.partialToken,
          userId: result.userId,
          message: 'Two-factor authentication required'
        });
      }

      res.status(200).json({
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      logger.error('Login controller error:', error);
      
      if (error.message.includes('Invalid credentials')) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: 'Invalid email or password'
        });
      }

      if (error.message.includes('locked')) {
        return res.status(423).json({ 
          error: 'Locked',
          message: error.message
        });
      }

      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to login'
      });
    }
  }

  /**
   * Verify 2FA code
   * POST /api/auth/2fa/verify
   */
  static async verify2FA(req, res) {
    try {
      const { userId, token } = req.body;

      if (!userId || !token) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'User ID and 2FA token are required'
        });
      }

      const result = await AuthService.verify2FA(userId, token);

      res.status(200).json({
        message: '2FA verification successful',
        data: result
      });
    } catch (error) {
      logger.error('2FA verification controller error:', error);
      
      if (error.message.includes('Invalid')) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: error.message
        });
      }

      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to verify 2FA code'
      });
    }
  }

  /**
   * Enable 2FA for user
   * POST /api/auth/2fa/enable
   */
  static async enable2FA(req, res) {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: 'Authentication required'
        });
      }

      const result = await AuthService.enable2FA(req.user.userId);

      res.status(200).json({
        message: '2FA enabled successfully',
        data: result
      });
    } catch (error) {
      logger.error('Enable 2FA controller error:', error);
      
      if (error.message.includes('already enabled')) {
        return res.status(409).json({ 
          error: 'Conflict',
          message: error.message
        });
      }

      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to enable 2FA'
      });
    }
  }

  /**
   * Disable 2FA for user
   * POST /api/auth/2fa/disable
   */
  static async disable2FA(req, res) {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: 'Authentication required'
        });
      }

      const { password } = req.body;

      if (!password) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'Password is required to disable 2FA'
        });
      }

      await AuthService.disable2FA(req.user.userId, password);

      res.status(200).json({
        message: '2FA disabled successfully'
      });
    } catch (error) {
      logger.error('Disable 2FA controller error:', error);
      
      if (error.message.includes('Invalid password')) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: error.message
        });
      }

      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to disable 2FA'
      });
    }
  }

  /**
   * Request password reset
   * POST /api/auth/forgot-password
   */
  static async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'Email is required'
        });
      }

      const resetToken = await AuthService.requestPasswordReset(email);

      // In production, send reset token via email
      // For now, return it in response (NOT SECURE - for development only)
      if (process.env.NODE_ENV === 'development' && resetToken) {
        res.status(200).json({
          message: 'Password reset token generated',
          token: resetToken, // Remove this in production
          note: 'In production, this token will be sent via email'
        });
      } else {
        res.status(200).json({
          message: 'If the email exists, a password reset link has been sent'
        });
      }
    } catch (error) {
      logger.error('Forgot password controller error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to process password reset request'
      });
    }
  }

  /**
   * Reset password with token
   * POST /api/auth/reset-password
   */
  static async resetPassword(req, res) {
    try {
      const { userId, token, newPassword } = req.body;

      if (!userId || !token || !newPassword) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'User ID, token, and new password are required'
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'Password must be at least 8 characters long'
        });
      }

      await AuthService.resetPassword(userId, token, newPassword);

      res.status(200).json({
        message: 'Password reset successful'
      });
    } catch (error) {
      logger.error('Reset password controller error:', error);
      
      if (error.message.includes('Invalid or expired')) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: error.message
        });
      }

      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to reset password'
      });
    }
  }

  /**
   * Change password (authenticated user)
   * PUT /api/auth/change-password
   */
  static async changePassword(req, res) {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: 'Authentication required'
        });
      }

      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'Current password and new password are required'
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'New password must be at least 8 characters long'
        });
      }

      await AuthService.changePassword(req.user.userId, currentPassword, newPassword);

      res.status(200).json({
        message: 'Password changed successfully'
      });
    } catch (error) {
      logger.error('Change password controller error:', error);
      
      if (error.message.includes('incorrect')) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: error.message
        });
      }

      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to change password'
      });
    }
  }

  /**
   * Refresh access token
   * POST /api/auth/refresh
   */
  static async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({ 
          error: 'Bad Request',
          message: 'Refresh token is required'
        });
      }

      const result = await AuthService.refreshAccessToken(refreshToken);

      res.status(200).json({
        message: 'Token refreshed successfully',
        data: result
      });
    } catch (error) {
      logger.error('Refresh token controller error:', error);
      
      res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Invalid refresh token'
      });
    }
  }

  /**
   * Logout user
   * POST /api/auth/logout
   */
  static async logout(req, res) {
    try {
      // In a production system with token blacklisting or session storage,
      // you would invalidate the token here
      
      res.status(200).json({
        message: 'Logout successful'
      });
    } catch (error) {
      logger.error('Logout controller error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to logout'
      });
    }
  }

  /**
   * Get current user profile
   * GET /api/auth/me
   */
  static async getCurrentUser(req, res) {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: 'Unauthorized',
          message: 'Authentication required'
        });
      }

      res.status(200).json({
        data: req.user
      });
    } catch (error) {
      logger.error('Get current user controller error:', error);
      res.status(500).json({ 
        error: 'Internal Server Error',
        message: 'Failed to get user profile'
      });
    }
  }
}

module.exports = AuthController;

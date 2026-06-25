const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const User = require('../models/User');
const { logger } = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '24h';
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY || '7d';

// Account lockout configuration
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MINUTES = 15;
const LOCKOUT_DURATION_MINUTES = 30;

class AuthService {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Created user and token
   */
  static async register(userData) {
    try {
      // Check if user already exists
      const existingUser = await User.findByEmail(userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      const existingUsername = await User.findByUsername(userData.username);
      if (existingUsername) {
        throw new Error('Username already taken');
      }

      // Create user
      const user = await User.create(userData);
      
      // Generate token
      const token = this.generateToken(user);
      const refreshToken = this.generateRefreshToken(user);

      logger.info(`User registered: ${user.email}`);

      return {
        user: this._sanitizeUser(user),
        token,
        refreshToken
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Login user
   * @param {string} email - User email or username
   * @param {string} password - User password
   * @returns {Promise<Object>} User and token
   */
  static async login(email, password) {
    try {
      // Find user by email or username
      let user = await User.findByEmail(email);
      if (!user) {
        user = await User.findByUsername(email);
      }

      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Check if account is locked
      if (User.isAccountLocked(user)) {
        const lockTimeRemaining = Math.ceil(
          (new Date(user.accountLockedUntil) - new Date()) / 1000 / 60
        );
        throw new Error(
          `Account is locked due to multiple failed login attempts. Try again in ${lockTimeRemaining} minutes.`
        );
      }

      // Verify password
      const isPasswordValid = await User.verifyPassword(password, user.passwordHash);

      if (!isPasswordValid) {
        // Increment failed login attempts
        const newAttempts = user.failedLoginAttempts + 1;
        await User.updateFailedLoginAttempts(user.id, newAttempts);

        // Lock account if max attempts reached
        if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
          await User.lockAccount(user.id, LOCKOUT_DURATION_MINUTES);
          logger.warn(`Account locked for user: ${user.email}`);
          throw new Error(
            `Account locked due to ${MAX_LOGIN_ATTEMPTS} failed login attempts. Try again in ${LOCKOUT_DURATION_MINUTES} minutes.`
          );
        }

        throw new Error('Invalid credentials');
      }

      // Reset failed login attempts on successful login
      if (user.failedLoginAttempts > 0) {
        await User.resetFailedLoginAttempts(user.id);
      }

      // Check if 2FA is enabled
      if (user.twoFactorEnabled) {
        // Return partial token that requires 2FA verification
        const partialToken = this.generatePartialToken(user);
        return {
          requires2FA: true,
          partialToken,
          userId: user.id
        };
      }

      // Generate tokens
      const token = this.generateToken(user);
      const refreshToken = this.generateRefreshToken(user);

      logger.info(`User logged in: ${user.email}`);

      return {
        user: this._sanitizeUser(user),
        token,
        refreshToken
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Verify 2FA token and complete login
   * @param {number} userId - User ID
   * @param {string} token - 2FA token (TOTP or backup code)
   * @returns {Promise<Object>} User and token
   */
  static async verify2FA(userId, token) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      if (!user.twoFactorEnabled) {
        throw new Error('2FA is not enabled for this account');
      }

      let isValid = false;

      // Try TOTP first
      if (user.twoFactorSecret) {
        isValid = speakeasy.totp.verify({
          secret: user.twoFactorSecret,
          encoding: 'base32',
          token: token,
          window: 2
        });
      }

      // If TOTP fails, try backup code
      if (!isValid) {
        isValid = await User.verifyBackupCode(userId, token);
      }

      if (!isValid) {
        throw new Error('Invalid 2FA code');
      }

      // Generate tokens
      const accessToken = this.generateToken(user);
      const refreshToken = this.generateRefreshToken(user);

      logger.info(`2FA verified for user: ${user.email}`);

      return {
        user: this._sanitizeUser(user),
        token: accessToken,
        refreshToken
      };
    } catch (error) {
      logger.error('2FA verification error:', error);
      throw error;
    }
  }

  /**
   * Enable 2FA for user
   * @param {number} userId - User ID
   * @returns {Promise<Object>} QR code and secret
   */
  static async enable2FA(userId) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      if (user.twoFactorEnabled) {
        throw new Error('2FA is already enabled');
      }

      // Generate TOTP secret
      const secret = speakeasy.generateSecret({
        name: `Dairy Management (${user.email})`,
        length: 32
      });

      // Generate QR code
      const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);

      // Generate backup codes
      const backupCodes = this._generateBackupCodes(10);

      // Store secret and backup codes
      await User.enable2FA(userId, secret.base32);
      await User.storeBackupCodes(userId, backupCodes);

      logger.info(`2FA enabled for user: ${user.email}`);

      return {
        secret: secret.base32,
        qrCode: qrCodeUrl,
        backupCodes
      };
    } catch (error) {
      logger.error('Enable 2FA error:', error);
      throw error;
    }
  }

  /**
   * Disable 2FA for user
   * @param {number} userId - User ID
   * @param {string} password - User password for verification
   * @returns {Promise<void>}
   */
  static async disable2FA(userId, password) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      // Verify password
      const isPasswordValid = await User.verifyPassword(password, user.passwordHash);
      if (!isPasswordValid) {
        throw new Error('Invalid password');
      }

      await User.disable2FA(userId);

      logger.info(`2FA disabled for user: ${user.email}`);
    } catch (error) {
      logger.error('Disable 2FA error:', error);
      throw error;
    }
  }

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise<string>} Reset token
   */
  static async requestPasswordReset(email) {
    try {
      const user = await User.findByEmail(email);

      if (!user) {
        // Don't reveal if email exists
        logger.info(`Password reset requested for non-existent email: ${email}`);
        return null;
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');

      // Store hashed token
      await User.storePasswordResetToken(user.id, resetToken);

      logger.info(`Password reset requested for user: ${user.email}`);

      return resetToken;
    } catch (error) {
      logger.error('Password reset request error:', error);
      throw error;
    }
  }

  /**
   * Reset password with token
   * @param {number} userId - User ID
   * @param {string} token - Reset token
   * @param {string} newPassword - New password
   * @returns {Promise<void>}
   */
  static async resetPassword(userId, token, newPassword) {
    try {
      // Verify token
      const isValidToken = await User.verifyPasswordResetToken(userId, token);

      if (!isValidToken) {
        throw new Error('Invalid or expired reset token');
      }

      // Update password
      await User.updatePassword(userId, newPassword);

      // Clear reset token
      await User.clearPasswordResetToken(userId);

      logger.info(`Password reset completed for user ID: ${userId}`);
    } catch (error) {
      logger.error('Password reset error:', error);
      throw error;
    }
  }

  /**
   * Change password (authenticated user)
   * @param {number} userId - User ID
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<void>}
   */
  static async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isPasswordValid = await User.verifyPassword(currentPassword, user.passwordHash);
      if (!isPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Update password
      await User.updatePassword(userId, newPassword);

      logger.info(`Password changed for user: ${user.email}`);
    } catch (error) {
      logger.error('Change password error:', error);
      throw error;
    }
  }

  /**
   * Refresh access token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<Object>} New tokens
   */
  static async refreshAccessToken(refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, JWT_SECRET);

      const user = await User.findById(decoded.userId);

      if (!user) {
        throw new Error('User not found');
      }

      // Generate new tokens
      const newToken = this.generateToken(user);
      const newRefreshToken = this.generateRefreshToken(user);

      return {
        token: newToken,
        refreshToken: newRefreshToken
      };
    } catch (error) {
      logger.error('Token refresh error:', error);
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Generate JWT access token
   * @param {Object} user - User object
   * @returns {string} JWT token
   */
  static generateToken(user) {
    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );
  }

  /**
   * Generate JWT refresh token
   * @param {Object} user - User object
   * @returns {string} Refresh token
   */
  static generateRefreshToken(user) {
    return jwt.sign(
      {
        userId: user.id,
        type: 'refresh'
      },
      JWT_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRY }
    );
  }

  /**
   * Generate partial token for 2FA flow
   * @param {Object} user - User object
   * @returns {string} Partial token
   */
  static generatePartialToken(user) {
    return jwt.sign(
      {
        userId: user.id,
        partial: true
      },
      JWT_SECRET,
      { expiresIn: '15m' }
    );
  }

  /**
   * Verify JWT token
   * @param {string} token - JWT token
   * @returns {Object} Decoded token payload
   */
  static verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Generate backup codes
   * @param {number} count - Number of codes to generate
   * @returns {Array<string>} Backup codes
   */
  static _generateBackupCodes(count = 10) {
    const codes = [];
    for (let i = 0; i < count; i++) {
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      codes.push(code);
    }
    return codes;
  }

  /**
   * Sanitize user object (remove sensitive data)
   * @param {Object} user - User object
   * @returns {Object} Sanitized user
   */
  static _sanitizeUser(user) {
    const { passwordHash, twoFactorSecret, backupCodes, passwordResetToken, ...safeUser } = user;
    return safeUser;
  }
}

module.exports = AuthService;

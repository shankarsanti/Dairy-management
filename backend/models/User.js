const bcrypt = require('bcryptjs');
const { query, transaction } = require('../config/database');

class User {
  /**
   * Create a new user
   * @param {Object} userData - User data including username, email, password, role
   * @returns {Promise<Object>} Created user object
   */
  static async create(userData) {
    const { username, email, password, role = 'Farmer', phoneNumber } = userData;
    
    // Hash password with bcrypt (cost factor 12)
    const passwordHash = await bcrypt.hash(password, 12);
    
    const sql = `
      INSERT INTO users (username, email, password_hash, role, phone_number, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, true, NOW(), NOW())
    `;
    
    const result = await query(sql, [username, email, passwordHash, role, phoneNumber]);
    
    return {
      id: result.insertId,
      username,
      email,
      role,
      phoneNumber,
      isActive: true
    };
  }

  /**
   * Find user by ID
   * @param {number} id - User ID
   * @returns {Promise<Object|null>} User object or null
   */
  static async findById(id) {
    const sql = `SELECT * FROM users WHERE id = ? AND is_active = true`;
    const results = await query(sql, [id]);
    
    if (results.length === 0) return null;
    
    return this._formatUser(results[0]);
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @returns {Promise<Object|null>} User object or null
   */
  static async findByEmail(email) {
    const sql = `SELECT * FROM users WHERE email = ? AND is_active = true`;
    const results = await query(sql, [email]);
    
    if (results.length === 0) return null;
    
    return this._formatUser(results[0]);
  }

  /**
   * Find user by username
   * @param {string} username - Username
   * @returns {Promise<Object|null>} User object or null
   */
  static async findByUsername(username) {
    const sql = `SELECT * FROM users WHERE username = ? AND is_active = true`;
    const results = await query(sql, [username]);
    
    if (results.length === 0) return null;
    
    return this._formatUser(results[0]);
  }

  /**
   * Verify password
   * @param {string} plainPassword - Plain text password
   * @param {string} hashedPassword - Hashed password from database
   * @returns {Promise<boolean>} True if password matches
   */
  static async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  /**
   * Update user
   * @param {number} id - User ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} Updated user object
   */
  static async update(id, updates) {
    const allowedFields = ['username', 'email', 'phone_number', 'is_active'];
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      const snakeKey = this._camelToSnake(key);
      if (allowedFields.includes(snakeKey)) {
        fields.push(`${snakeKey} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    fields.push('updated_at = NOW()');
    values.push(id);

    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    await query(sql, values);

    return this.findById(id);
  }

  /**
   * Update password
   * @param {number} id - User ID
   * @param {string} newPassword - New plain text password
   * @returns {Promise<void>}
   */
  static async updatePassword(id, newPassword) {
    const passwordHash = await bcrypt.hash(newPassword, 12);
    const sql = `UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?`;
    await query(sql, [passwordHash, id]);
  }

  /**
   * Update failed login attempts
   * @param {number} id - User ID
   * @param {number} attempts - Number of failed attempts
   * @returns {Promise<void>}
   */
  static async updateFailedLoginAttempts(id, attempts) {
    const sql = `
      UPDATE users 
      SET failed_login_attempts = ?, 
          last_failed_login = NOW(),
          updated_at = NOW()
      WHERE id = ?
    `;
    await query(sql, [attempts, id]);
  }

  /**
   * Lock account due to failed login attempts
   * @param {number} id - User ID
   * @param {number} lockDurationMinutes - Duration to lock account (default 30 minutes)
   * @returns {Promise<void>}
   */
  static async lockAccount(id, lockDurationMinutes = 30) {
    const sql = `
      UPDATE users 
      SET account_locked_until = DATE_ADD(NOW(), INTERVAL ? MINUTE),
          updated_at = NOW()
      WHERE id = ?
    `;
    await query(sql, [lockDurationMinutes, id]);
  }

  /**
   * Reset failed login attempts
   * @param {number} id - User ID
   * @returns {Promise<void>}
   */
  static async resetFailedLoginAttempts(id) {
    const sql = `
      UPDATE users 
      SET failed_login_attempts = 0, 
          last_failed_login = NULL,
          account_locked_until = NULL,
          updated_at = NOW()
      WHERE id = ?
    `;
    await query(sql, [id]);
  }

  /**
   * Check if account is locked
   * @param {Object} user - User object
   * @returns {boolean} True if account is locked
   */
  static isAccountLocked(user) {
    if (!user.accountLockedUntil) return false;
    return new Date(user.accountLockedUntil) > new Date();
  }

  /**
   * Store password reset token
   * @param {number} userId - User ID
   * @param {string} token - Reset token
   * @returns {Promise<void>}
   */
  static async storePasswordResetToken(userId, token) {
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    const tokenHash = await bcrypt.hash(token, 10);
    
    const sql = `
      UPDATE users 
      SET password_reset_token = ?,
          password_reset_expires = ?,
          updated_at = NOW()
      WHERE id = ?
    `;
    await query(sql, [tokenHash, expiresAt, userId]);
  }

  /**
   * Verify password reset token
   * @param {number} userId - User ID
   * @param {string} token - Reset token
   * @returns {Promise<boolean>} True if token is valid
   */
  static async verifyPasswordResetToken(userId, token) {
    const user = await this.findById(userId);
    
    if (!user || !user.passwordResetToken || !user.passwordResetExpires) {
      return false;
    }

    // Check if token is expired
    if (new Date(user.passwordResetExpires) < new Date()) {
      return false;
    }

    // Verify token
    return bcrypt.compare(token, user.passwordResetToken);
  }

  /**
   * Clear password reset token
   * @param {number} userId - User ID
   * @returns {Promise<void>}
   */
  static async clearPasswordResetToken(userId) {
    const sql = `
      UPDATE users 
      SET password_reset_token = NULL,
          password_reset_expires = NULL,
          updated_at = NOW()
      WHERE id = ?
    `;
    await query(sql, [userId]);
  }

  /**
   * Enable 2FA for user
   * @param {number} userId - User ID
   * @param {string} secret - TOTP secret
   * @returns {Promise<void>}
   */
  static async enable2FA(userId, secret) {
    const sql = `
      UPDATE users 
      SET two_factor_enabled = true,
          two_factor_secret = ?,
          updated_at = NOW()
      WHERE id = ?
    `;
    await query(sql, [secret, userId]);
  }

  /**
   * Disable 2FA for user
   * @param {number} userId - User ID
   * @returns {Promise<void>}
   */
  static async disable2FA(userId) {
    const sql = `
      UPDATE users 
      SET two_factor_enabled = false,
          two_factor_secret = NULL,
          updated_at = NOW()
      WHERE id = ?
    `;
    await query(sql, [userId]);
  }

  /**
   * Store backup codes
   * @param {number} userId - User ID
   * @param {Array<string>} codes - Backup codes
   * @returns {Promise<void>}
   */
  static async storeBackupCodes(userId, codes) {
    const hashedCodes = await Promise.all(
      codes.map(code => bcrypt.hash(code, 10))
    );
    
    const sql = `
      UPDATE users 
      SET backup_codes = ?,
          updated_at = NOW()
      WHERE id = ?
    `;
    await query(sql, [JSON.stringify(hashedCodes), userId]);
  }

  /**
   * Verify and use backup code
   * @param {number} userId - User ID
   * @param {string} code - Backup code
   * @returns {Promise<boolean>} True if code is valid
   */
  static async verifyBackupCode(userId, code) {
    const user = await this.findById(userId);
    
    if (!user || !user.backupCodes) return false;
    
    const codes = JSON.parse(user.backupCodes);
    
    for (let i = 0; i < codes.length; i++) {
      const isValid = await bcrypt.compare(code, codes[i]);
      if (isValid) {
        // Remove used code
        codes.splice(i, 1);
        const sql = `UPDATE users SET backup_codes = ?, updated_at = NOW() WHERE id = ?`;
        await query(sql, [JSON.stringify(codes), userId]);
        return true;
      }
    }
    
    return false;
  }

  /**
   * Format user object from database row
   * @param {Object} row - Database row
   * @returns {Object} Formatted user object
   */
  static _formatUser(row) {
    return {
      id: row.id,
      username: row.username,
      email: row.email,
      passwordHash: row.password_hash,
      role: row.role,
      phoneNumber: row.phone_number,
      isActive: row.is_active,
      failedLoginAttempts: row.failed_login_attempts || 0,
      lastFailedLogin: row.last_failed_login,
      accountLockedUntil: row.account_locked_until,
      passwordResetToken: row.password_reset_token,
      passwordResetExpires: row.password_reset_expires,
      twoFactorEnabled: row.two_factor_enabled || false,
      twoFactorSecret: row.two_factor_secret,
      backupCodes: row.backup_codes,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  /**
   * Convert camelCase to snake_case
   * @param {string} str - CamelCase string
   * @returns {string} snake_case string
   */
  static _camelToSnake(str) {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }
}

module.exports = User;

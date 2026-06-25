const { logger } = require('../config/database');
const { query } = require('../config/database');

// Role permissions matrix
const PERMISSIONS = {
  Admin: {
    farmers: ['create', 'read', 'update', 'delete'],
    collections: ['create', 'read', 'update', 'delete'],
    quality: ['create', 'read', 'update', 'delete'],
    payments: ['create', 'read', 'update', 'delete'],
    herd: ['create', 'read', 'update', 'delete'],
    inventory: ['create', 'read', 'update', 'delete'],
    users: ['create', 'read', 'update', 'delete'],
    reports: ['create', 'read', 'export'],
    settings: ['read', 'update'],
    audit: ['read']
  },
  Manager: {
    farmers: ['create', 'read', 'update'],
    collections: ['create', 'read', 'update'],
    quality: ['create', 'read', 'update'],
    payments: ['read'],
    herd: ['create', 'read', 'update'],
    inventory: ['create', 'read', 'update'],
    reports: ['create', 'read', 'export'],
    settings: ['read']
  },
  Tester: {
    collections: ['create', 'read'],
    quality: ['create', 'read', 'update'],
    farmers: ['read'],
    herd: ['read']
  },
  Farmer: {
    profile: ['read', 'update'],
    collections: ['read'],
    payments: ['read'],
    herd: ['create', 'read', 'update'],
    notifications: ['read', 'update']
  }
};

/**
 * Middleware to check if user has required role
 * @param {Array<string>} allowedRoles - Array of allowed roles
 * @returns {Function} Express middleware
 */
function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        logger.warn('RBAC: No user in request');
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const userRole = req.user.role;

      if (!allowedRoles.includes(userRole)) {
        logger.warn(`RBAC: User ${req.user.email} with role ${userRole} attempted to access resource requiring ${allowedRoles}`);
        
        // Log unauthorized access attempt to audit logs
        await logUnauthorizedAccess(
          req.user.id,
          req.path,
          req.method,
          userRole,
          allowedRoles
        );

        return res.status(403).json({ 
          error: 'Forbidden',
          message: 'You do not have permission to access this resource'
        });
      }

      next();
    } catch (error) {
      logger.error('RBAC middleware error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}

/**
 * Middleware to check if user has required permission
 * @param {string} resource - Resource name
 * @param {string} action - Action name (create, read, update, delete)
 * @returns {Function} Express middleware
 */
function requirePermission(resource, action) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        logger.warn('RBAC: No user in request');
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const userRole = req.user.role;
      const rolePermissions = PERMISSIONS[userRole];

      if (!rolePermissions) {
        logger.warn(`RBAC: Unknown role ${userRole}`);
        return res.status(403).json({ error: 'Forbidden' });
      }

      const resourcePermissions = rolePermissions[resource];

      if (!resourcePermissions || !resourcePermissions.includes(action)) {
        logger.warn(`RBAC: User ${req.user.email} with role ${userRole} attempted ${action} on ${resource}`);
        
        // Log unauthorized access attempt
        await logUnauthorizedAccess(
          req.user.id,
          req.path,
          req.method,
          userRole,
          [resource, action]
        );

        return res.status(403).json({ 
          error: 'Forbidden',
          message: `You do not have permission to ${action} ${resource}`
        });
      }

      next();
    } catch (error) {
      logger.error('RBAC permission middleware error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}

/**
 * Middleware to check if user can access their own resource or is an admin
 * @param {string} userIdParam - Parameter name for user ID in request
 * @returns {Function} Express middleware
 */
function requireOwnershipOrAdmin(userIdParam = 'userId') {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const requestedUserId = parseInt(req.params[userIdParam] || req.body[userIdParam]);
      const currentUserId = req.user.userId;
      const userRole = req.user.role;

      // Admin can access any resource
      if (userRole === 'Admin') {
        return next();
      }

      // User can only access their own resource
      if (currentUserId !== requestedUserId) {
        logger.warn(`RBAC: User ${req.user.email} attempted to access resource belonging to user ${requestedUserId}`);
        
        await logUnauthorizedAccess(
          req.user.id,
          req.path,
          req.method,
          userRole,
          ['ownership']
        );

        return res.status(403).json({ 
          error: 'Forbidden',
          message: 'You can only access your own resources'
        });
      }

      next();
    } catch (error) {
      logger.error('RBAC ownership middleware error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}

/**
 * Check if user has permission (non-middleware function)
 * @param {string} role - User role
 * @param {string} resource - Resource name
 * @param {string} action - Action name
 * @returns {boolean} True if user has permission
 */
function hasPermission(role, resource, action) {
  const rolePermissions = PERMISSIONS[role];
  if (!rolePermissions) return false;

  const resourcePermissions = rolePermissions[resource];
  if (!resourcePermissions) return false;

  return resourcePermissions.includes(action);
}

/**
 * Get all permissions for a role
 * @param {string} role - User role
 * @returns {Object} Permissions object
 */
function getRolePermissions(role) {
  return PERMISSIONS[role] || {};
}

/**
 * Log unauthorized access attempt to audit logs
 * @param {number} userId - User ID
 * @param {string} path - Request path
 * @param {string} method - HTTP method
 * @param {string} userRole - User role
 * @param {Array} requiredPermissions - Required permissions
 */
async function logUnauthorizedAccess(userId, path, method, userRole, requiredPermissions) {
  try {
    const sql = `
      INSERT INTO audit_logs 
      (user_id, action, resource, details, ip_address, user_agent, created_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;

    const details = JSON.stringify({
      path,
      method,
      userRole,
      requiredPermissions,
      result: 'unauthorized'
    });

    await query(sql, [
      userId,
      'UnauthorizedAccess',
      path,
      details,
      null, // IP address should be captured from request in actual implementation
      null  // User agent should be captured from request
    ]);
  } catch (error) {
    logger.error('Failed to log unauthorized access:', error);
    // Don't throw error, just log it
  }
}

/**
 * Middleware to enforce principle of least privilege
 * Logs all access to sensitive operations
 */
function auditSensitiveOperation(operationType) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Log the sensitive operation attempt
      const sql = `
        INSERT INTO audit_logs 
        (user_id, action, resource, details, ip_address, user_agent, created_at)
        VALUES (?, ?, ?, ?, ?, ?, NOW())
      `;

      const details = JSON.stringify({
        path: req.path,
        method: req.method,
        operationType,
        body: req.body
      });

      await query(sql, [
        req.user.userId,
        operationType,
        req.path,
        details,
        req.ip,
        req.get('user-agent')
      ]);

      next();
    } catch (error) {
      logger.error('Audit middleware error:', error);
      // Continue even if audit fails
      next();
    }
  };
}

module.exports = {
  requireRole,
  requirePermission,
  requireOwnershipOrAdmin,
  hasPermission,
  getRolePermissions,
  auditSensitiveOperation,
  PERMISSIONS
};

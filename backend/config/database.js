const mysql = require('mysql2/promise');
const logger = require('./logger');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'dairy_management',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
};

// Create connection pool
let pool = null;

async function createPool(retries = 3, delay = 5000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      pool = mysql.createPool(dbConfig);
      
      // Test connection
      const connection = await pool.getConnection();
      await connection.ping();
      connection.release();
      
      logger.info('Database connection pool created successfully');
      return pool;
    } catch (error) {
      logger.error(`Failed to create database pool (attempt ${attempt}/${retries}):`, error.message);
      
      if (attempt < retries) {
        logger.info(`Retrying in ${delay / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        logger.error('Max connection attempts reached. Giving up.');
        throw error;
      }
    }
  }
}

async function getConnection() {
  if (!pool) {
    await createPool();
  }
  
  try {
    return await pool.getConnection();
  } catch (error) {
    logger.error('Failed to get connection from pool:', error.message);
    
    // Try to recreate pool if connection failed
    if (error.code === 'PROTOCOL_CONNECTION_LOST' || error.code === 'ECONNREFUSED') {
      logger.info('Attempting to recreate connection pool...');
      pool = null;
      return await getConnection();
    }
    
    throw error;
  }
}

async function query(sql, params = []) {
  const connection = await getConnection();
  const startTime = Date.now();
  
  try {
    // Log query in development mode
    if (process.env.NODE_ENV === 'development') {
      logger.debug(`Executing query: ${sql}`, { params });
    }
    
    const [results] = await connection.query(sql, params);
    
    // Log query execution time
    const executionTime = Date.now() - startTime;
    if (executionTime > 1000) {
      logger.warn(`Slow query detected (${executionTime}ms): ${sql}`);
    }
    
    return results;
  } catch (error) {
    logger.error('Query error:', { 
      sql, 
      params: process.env.NODE_ENV === 'development' ? params : '[hidden]',
      error: error.message,
      code: error.code
    });
    throw error;
  } finally {
    connection.release();
  }
}

async function transaction(callback) {
  const connection = await getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    logger.error('Transaction error:', error);
    throw error;
  } finally {
    connection.release();
  }
}

async function healthCheck() {
  try {
    await query('SELECT 1');
    return { status: 'healthy' };
  } catch (error) {
    logger.error('Database health check failed:', error);
    return { status: 'unhealthy', error: error.message };
  }
}

async function closePool() {
  if (pool) {
    await pool.end();
    logger.info('Database connection pool closed');
  }
}

module.exports = {
  createPool,
  getConnection,
  query,
  transaction,
  healthCheck,
  closePool
};

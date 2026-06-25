const fs = require('fs').promises;
const path = require('path');
const mysql = require('mysql2/promise');
const { logger } = require('../config/database');

/**
 * Initialize database with schema
 * This script creates all tables and inserts default data
 */
async function initializeDatabase() {
  let connection;
  
  try {
    // Connect without database selection first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });

    const dbName = process.env.DB_NAME || 'dairy_management';
    
    // Create database if it doesn't exist
    logger.info(`Creating database ${dbName} if it doesn't exist...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    logger.info(`Database ${dbName} is ready`);
    
    // Use the database
    await connection.query(`USE \`${dbName}\``);
    
    // Read schema file
    const schemaPath = path.join(__dirname, '../config/schema.sql');
    logger.info(`Reading schema from ${schemaPath}...`);
    const schema = await fs.readFile(schemaPath, 'utf8');
    
    // Execute schema
    logger.info('Executing database schema...');
    await connection.query(schema);
    logger.info('Database schema created successfully');
    
    // Verify tables were created
    const [tables] = await connection.query('SHOW TABLES');
    logger.info(`Created ${tables.length} tables:`);
    tables.forEach(table => {
      const tableName = Object.values(table)[0];
      logger.info(`  - ${tableName}`);
    });
    
    return {
      success: true,
      message: 'Database initialized successfully',
      tablesCreated: tables.length
    };
    
  } catch (error) {
    logger.error('Database initialization failed:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

/**
 * Check if database exists and has tables
 */
async function checkDatabaseStatus() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });

    const dbName = process.env.DB_NAME || 'dairy_management';
    
    // Check if database exists
    const [databases] = await connection.query(
      'SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?',
      [dbName]
    );
    
    if (databases.length === 0) {
      return {
        exists: false,
        tablesCount: 0
      };
    }
    
    // Check tables
    await connection.query(`USE \`${dbName}\``);
    const [tables] = await connection.query('SHOW TABLES');
    
    return {
      exists: true,
      tablesCount: tables.length,
      tables: tables.map(t => Object.values(t)[0])
    };
    
  } catch (error) {
    logger.error('Database status check failed:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

/**
 * Drop all tables (use with caution!)
 */
async function dropAllTables() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'dairy_management'
    });

    // Disable foreign key checks
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    
    // Get all tables
    const [tables] = await connection.query('SHOW TABLES');
    
    logger.info(`Dropping ${tables.length} tables...`);
    
    // Drop each table
    for (const table of tables) {
      const tableName = Object.values(table)[0];
      await connection.query(`DROP TABLE IF EXISTS \`${tableName}\``);
      logger.info(`  - Dropped ${tableName}`);
    }
    
    // Re-enable foreign key checks
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    
    logger.info('All tables dropped successfully');
    
    return {
      success: true,
      message: 'All tables dropped successfully',
      tablesDropped: tables.length
    };
    
  } catch (error) {
    logger.error('Failed to drop tables:', error);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// CLI commands
if (require.main === module) {
  const command = process.argv[2];
  
  require('dotenv').config();
  
  switch (command) {
    case 'init':
      initializeDatabase()
        .then(result => {
          logger.info('Success:', result);
          process.exit(0);
        })
        .catch(error => {
          logger.error('Error:', error);
          process.exit(1);
        });
      break;
      
    case 'status':
      checkDatabaseStatus()
        .then(status => {
          logger.info('Database Status:', status);
          process.exit(0);
        })
        .catch(error => {
          logger.error('Error:', error);
          process.exit(1);
        });
      break;
      
    case 'drop':
      logger.warn('WARNING: This will drop all tables!');
      dropAllTables()
        .then(result => {
          logger.info('Success:', result);
          process.exit(0);
        })
        .catch(error => {
          logger.error('Error:', error);
          process.exit(1);
        });
      break;
      
    case 'reset':
      logger.warn('WARNING: This will drop and recreate all tables!');
      dropAllTables()
        .then(() => initializeDatabase())
        .then(result => {
          logger.info('Success:', result);
          process.exit(0);
        })
        .catch(error => {
          logger.error('Error:', error);
          process.exit(1);
        });
      break;
      
    default:
      console.log(`
Database Initialization Utility

Usage:
  node utils/dbInit.js <command>

Commands:
  init    - Initialize database with schema
  status  - Check database status
  drop    - Drop all tables (WARNING: destructive!)
  reset   - Drop and recreate all tables (WARNING: destructive!)

Examples:
  node utils/dbInit.js init
  node utils/dbInit.js status
      `);
      process.exit(0);
  }
}

module.exports = {
  initializeDatabase,
  checkDatabaseStatus,
  dropAllTables
};

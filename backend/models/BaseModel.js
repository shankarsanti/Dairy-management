const { query, transaction } = require('../config/database');

/**
 * Base Model providing common CRUD operations
 * All models can extend this for standard database operations
 */
class BaseModel {
  /**
   * @param {string} tableName - Name of the database table
   */
  constructor(tableName) {
    this.tableName = tableName;
  }

  /**
   * Find all records with optional filters and pagination
   * @param {Object} options - Query options
   * @param {Object} options.where - WHERE conditions (key-value pairs)
   * @param {Array<string>} options.select - Columns to select
   * @param {string} options.orderBy - ORDER BY clause
   * @param {number} options.limit - LIMIT clause
   * @param {number} options.offset - OFFSET clause
   * @returns {Promise<Array>} Array of records
   */
  async findAll(options = {}) {
    const { where = {}, select = ['*'], orderBy, limit, offset } = options;
    
    let sql = `SELECT ${select.join(', ')} FROM ${this.tableName}`;
    const params = [];
    
    // Build WHERE clause
    if (Object.keys(where).length > 0) {
      const conditions = Object.keys(where).map(key => {
        params.push(where[key]);
        return `${key} = ?`;
      });
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }
    
    // Add ORDER BY
    if (orderBy) {
      sql += ` ORDER BY ${orderBy}`;
    }
    
    // Add LIMIT and OFFSET
    if (limit) {
      sql += ` LIMIT ?`;
      params.push(limit);
      
      if (offset) {
        sql += ` OFFSET ?`;
        params.push(offset);
      }
    }
    
    return await query(sql, params);
  }

  /**
   * Find a single record by ID
   * @param {number} id - Record ID
   * @param {Array<string>} select - Columns to select
   * @returns {Promise<Object|null>} Record or null if not found
   */
  async findById(id, select = ['*']) {
    const sql = `SELECT ${select.join(', ')} FROM ${this.tableName} WHERE id = ? LIMIT 1`;
    const results = await query(sql, [id]);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Find a single record by conditions
   * @param {Object} where - WHERE conditions (key-value pairs)
   * @param {Array<string>} select - Columns to select
   * @returns {Promise<Object|null>} Record or null if not found
   */
  async findOne(where = {}, select = ['*']) {
    const conditions = Object.keys(where).map(key => `${key} = ?`);
    const params = Object.values(where);
    
    const sql = `SELECT ${select.join(', ')} FROM ${this.tableName} WHERE ${conditions.join(' AND ')} LIMIT 1`;
    const results = await query(sql, params);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Create a new record
   * @param {Object} data - Record data (key-value pairs)
   * @returns {Promise<Object>} Created record with ID
   */
  async create(data) {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = values.map(() => '?').join(', ');
    
    const sql = `INSERT INTO ${this.tableName} (${columns.join(', ')}) VALUES (${placeholders})`;
    const result = await query(sql, values);
    
    return {
      id: result.insertId,
      ...data
    };
  }

  /**
   * Update a record by ID
   * @param {number} id - Record ID
   * @param {Object} data - Updated data (key-value pairs)
   * @returns {Promise<Object>} Update result
   */
  async update(id, data) {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const setClause = columns.map(col => `${col} = ?`).join(', ');
    
    const sql = `UPDATE ${this.tableName} SET ${setClause} WHERE id = ?`;
    const result = await query(sql, [...values, id]);
    
    return {
      affectedRows: result.affectedRows,
      changedRows: result.changedRows
    };
  }

  /**
   * Update records matching conditions
   * @param {Object} where - WHERE conditions (key-value pairs)
   * @param {Object} data - Updated data (key-value pairs)
   * @returns {Promise<Object>} Update result
   */
  async updateWhere(where, data) {
    const setColumns = Object.keys(data);
    const setValues = Object.values(data);
    const setClause = setColumns.map(col => `${col} = ?`).join(', ');
    
    const whereColumns = Object.keys(where);
    const whereValues = Object.values(where);
    const whereClause = whereColumns.map(col => `${col} = ?`).join(' AND ');
    
    const sql = `UPDATE ${this.tableName} SET ${setClause} WHERE ${whereClause}`;
    const result = await query(sql, [...setValues, ...whereValues]);
    
    return {
      affectedRows: result.affectedRows,
      changedRows: result.changedRows
    };
  }

  /**
   * Delete a record by ID
   * @param {number} id - Record ID
   * @returns {Promise<Object>} Delete result
   */
  async delete(id) {
    const sql = `DELETE FROM ${this.tableName} WHERE id = ?`;
    const result = await query(sql, [id]);
    
    return {
      affectedRows: result.affectedRows
    };
  }

  /**
   * Delete records matching conditions
   * @param {Object} where - WHERE conditions (key-value pairs)
   * @returns {Promise<Object>} Delete result
   */
  async deleteWhere(where) {
    const columns = Object.keys(where);
    const values = Object.values(where);
    const conditions = columns.map(col => `${col} = ?`).join(' AND ');
    
    const sql = `DELETE FROM ${this.tableName} WHERE ${conditions}`;
    const result = await query(sql, values);
    
    return {
      affectedRows: result.affectedRows
    };
  }

  /**
   * Count records matching conditions
   * @param {Object} where - WHERE conditions (key-value pairs)
   * @returns {Promise<number>} Count of records
   */
  async count(where = {}) {
    let sql = `SELECT COUNT(*) as count FROM ${this.tableName}`;
    const params = [];
    
    if (Object.keys(where).length > 0) {
      const conditions = Object.keys(where).map(key => {
        params.push(where[key]);
        return `${key} = ?`;
      });
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }
    
    const results = await query(sql, params);
    return results[0].count;
  }

  /**
   * Check if a record exists
   * @param {Object} where - WHERE conditions (key-value pairs)
   * @returns {Promise<boolean>} True if exists, false otherwise
   */
  async exists(where) {
    const count = await this.count(where);
    return count > 0;
  }

  /**
   * Execute a raw SQL query (use with caution)
   * @param {string} sql - SQL query
   * @param {Array} params - Query parameters
   * @returns {Promise<Array>} Query results
   */
  async raw(sql, params = []) {
    return await query(sql, params);
  }

  /**
   * Execute operations in a transaction
   * @param {Function} callback - Callback function receiving connection
   * @returns {Promise} Transaction result
   */
  async transaction(callback) {
    return await transaction(callback);
  }

  /**
   * Paginate results
   * @param {Object} options - Pagination options
   * @param {number} options.page - Page number (1-based)
   * @param {number} options.pageSize - Records per page
   * @param {Object} options.where - WHERE conditions
   * @param {string} options.orderBy - ORDER BY clause
   * @returns {Promise<Object>} Paginated results with metadata
   */
  async paginate(options = {}) {
    const { page = 1, pageSize = 20, where = {}, orderBy = 'id DESC' } = options;
    
    const offset = (page - 1) * pageSize;
    const limit = pageSize;
    
    // Get total count
    const totalRecords = await this.count(where);
    const totalPages = Math.ceil(totalRecords / pageSize);
    
    // Get paginated data
    const data = await this.findAll({
      where,
      orderBy,
      limit,
      offset
    });
    
    return {
      data,
      pagination: {
        page,
        pageSize,
        totalRecords,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  }

  /**
   * Bulk insert multiple records
   * @param {Array<Object>} records - Array of records to insert
   * @returns {Promise<Object>} Insert result
   */
  async bulkCreate(records) {
    if (records.length === 0) {
      throw new Error('No records to insert');
    }
    
    const columns = Object.keys(records[0]);
    const placeholders = records.map(() => 
      `(${columns.map(() => '?').join(', ')})`
    ).join(', ');
    
    const values = records.flatMap(record => Object.values(record));
    
    const sql = `INSERT INTO ${this.tableName} (${columns.join(', ')}) VALUES ${placeholders}`;
    const result = await query(sql, values);
    
    return {
      affectedRows: result.affectedRows,
      insertId: result.insertId
    };
  }

  /**
   * Soft delete (set is_active = false)
   * @param {number} id - Record ID
   * @returns {Promise<Object>} Update result
   */
  async softDelete(id) {
    return await this.update(id, { is_active: false });
  }

  /**
   * Restore soft deleted record
   * @param {number} id - Record ID
   * @returns {Promise<Object>} Update result
   */
  async restore(id) {
    return await this.update(id, { is_active: true });
  }
}

module.exports = BaseModel;

# Database Setup Guide

## Overview

The Dairy Management Platform uses MySQL 8+ as its database. This document provides instructions for database setup, schema management, and common operations.

## Database Schema

The database consists of 24 tables organized into the following categories:

### Core Tables
- **users**: System users (Admin, Manager, Tester, Staff roles)
- **farmers**: Milk supplier registration and information
- **collections**: Milk delivery records with quality measurements
- **quality_tests**: Quality test results for collections
- **disputes**: Dispute management for quality and payment issues
- **payments**: Payment processing and history
- **invoices**: Invoice generation and storage

### Herd Management
- **animals**: Animal registration and tracking
- **health_records**: Health event tracking
- **vaccinations**: Vaccination schedules and records

### Inventory Management
- **inventory_items**: Inventory items (feed, medicine, equipment)
- **inventory_transactions**: Stock movements
- **suppliers**: Supplier information
- **purchase_orders**: Purchase order management
- **purchase_order_items**: PO line items

### Route Management
- **routes**: Collection routes
- **staff**: Staff information
- **route_assignments**: Staff-to-route assignments
- **farmer_routes**: Farmer-to-route mappings

### System Tables
- **notifications**: Notification delivery tracking
- **notification_preferences**: User notification preferences
- **audit_logs**: Audit trail for sensitive operations
- **system_settings**: System configuration
- **offline_queue**: Offline sync queue for mobile operations

## Database Setup

### Prerequisites

1. **MySQL 8.0+** installed and running
2. **Node.js 18+** installed
3. Database credentials configured in `.env` file

### Environment Configuration

Copy `.env.example` to `.env` and configure database settings:

```bash
cp .env.example .env
```

Update the following variables:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=dairy_management
```

### Database Initialization

The project includes utility scripts for database management:

#### 1. Initialize Database (First Time Setup)
```bash
npm run db:init
```

This command will:
- Create the database if it doesn't exist
- Create all 24 tables with proper indexes and foreign keys
- Insert default system settings
- Create a default admin user (username: `admin`, password: `admin123`)

#### 2. Check Database Status
```bash
npm run db:status
```

Shows:
- Whether database exists
- Number of tables
- List of all tables

#### 3. Reset Database (Development Only)
```bash
npm run db:reset
```

**⚠️ WARNING**: This drops all tables and recreates them. All data will be lost!

#### 4. Drop All Tables (Development Only)
```bash
npm run db:drop
```

**⚠️ WARNING**: This permanently deletes all tables and data!

## Database Connection

### Connection Pool Configuration

The application uses MySQL2 connection pooling with the following settings:

```javascript
{
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
}
```

### Health Check

The application includes automatic health checking with retry logic:

- **Retries**: 3 attempts with 5-second delay
- **Auto-reconnect**: Automatically recreates pool on connection loss
- **Slow query logging**: Warns if query takes > 1 second

### Health Endpoint

Check database health:
```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2026-06-21T16:28:46.601Z",
  "database": {
    "status": "healthy"
  }
}
```

## Base Model Utilities

All database models extend the `BaseModel` class which provides:

### CRUD Operations
- `findAll(options)` - Find all records with filters, pagination, ordering
- `findById(id)` - Find single record by ID
- `findOne(where)` - Find single record by conditions
- `create(data)` - Create new record
- `update(id, data)` - Update record by ID
- `updateWhere(where, data)` - Update multiple records
- `delete(id)` - Delete record by ID
- `deleteWhere(where)` - Delete multiple records

### Advanced Operations
- `count(where)` - Count records
- `exists(where)` - Check if record exists
- `paginate(options)` - Paginated results with metadata
- `bulkCreate(records)` - Bulk insert
- `softDelete(id)` - Soft delete (set is_active = false)
- `restore(id)` - Restore soft-deleted record

### Transaction Support
```javascript
await model.transaction(async (connection) => {
  // All operations within this callback are atomic
  await connection.query('INSERT INTO ...');
  await connection.query('UPDATE ...');
  // Automatically commits on success, rolls back on error
});
```

### Example Usage

```javascript
const BaseModel = require('./models/BaseModel');

class FarmerModel extends BaseModel {
  constructor() {
    super('farmers');
  }
  
  async findActive() {
    return this.findAll({ 
      where: { is_active: true },
      orderBy: 'name ASC'
    });
  }
}

const farmerModel = new FarmerModel();

// Create farmer
const farmer = await farmerModel.create({
  farmer_id: 'F001',
  name: 'John Doe',
  mobile: '1234567890',
  address: '123 Main St',
  village: 'Springfield'
});

// Paginate farmers
const result = await farmerModel.paginate({
  page: 1,
  pageSize: 20,
  where: { is_active: true },
  orderBy: 'name ASC'
});
```

## Default Data

### System Settings

The database is initialized with default system settings:

| Setting Key | Default Value | Description |
|-------------|---------------|-------------|
| cow_base_rate | 45.00 | Base rate per liter for cow milk |
| buffalo_base_rate | 55.00 | Base rate per liter for buffalo milk |
| fat_threshold | 3.5 | Minimum fat % for bonus |
| snf_threshold | 8.5 | Minimum SNF % for bonus |
| fat_bonus_rate | 2.00 | Bonus per fat % point above threshold |
| snf_bonus_rate | 1.50 | Bonus per SNF % point above threshold |
| dairy_name | Pooja Dairy | Dairy cooperative name |
| max_failed_logins | 5 | Max failed login attempts before lockout |
| lockout_duration_minutes | 30 | Account lockout duration |
| session_timeout_hours | 24 | Session timeout duration |

### Default Admin User

- **Username**: `admin`
- **Password**: `admin123`
- **Role**: Admin
- **Email**: admin@poojadairy.com

**⚠️ IMPORTANT**: Change the default admin password immediately after first login!

## Database Maintenance

### Backup

Regular backups are essential. Use MySQL tools:

```bash
# Backup database
mysqldump -u root -p dairy_management > backup_$(date +%Y%m%d_%H%M%S).sql

# Backup with compression
mysqldump -u root -p dairy_management | gzip > backup_$(date +%Y%m%d_%H%M%S).sql.gz
```

### Restore

```bash
# Restore from backup
mysql -u root -p dairy_management < backup_file.sql

# Restore from compressed backup
gunzip < backup_file.sql.gz | mysql -u root -p dairy_management
```

### Performance Optimization

The schema includes indexes on:
- Primary keys (automatic)
- Foreign keys
- Frequently queried columns (farmer_id, collection_date, status, etc.)
- Search columns (name, mobile, email)

Monitor slow queries:
```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1;

-- View slow queries
SELECT * FROM mysql.slow_log;
```

## Troubleshooting

### Connection Issues

1. **Check MySQL is running**:
   ```bash
   mysqladmin -u root -p status
   ```

2. **Verify credentials**:
   ```bash
   mysql -u root -p
   ```

3. **Check database exists**:
   ```sql
   SHOW DATABASES LIKE 'dairy_management';
   ```

### Permission Issues

Grant necessary permissions:
```sql
GRANT ALL PRIVILEGES ON dairy_management.* TO 'your_user'@'localhost';
FLUSH PRIVILEGES;
```

### Table Issues

Check table structure:
```sql
USE dairy_management;
SHOW TABLES;
DESCRIBE users;
SHOW CREATE TABLE users;
```

### Reset Database

If you need to start fresh (development only):
```bash
npm run db:reset
```

## Production Considerations

### Security
1. Use strong passwords for database users
2. Limit database user permissions (no DROP, ALTER in production)
3. Enable SSL/TLS for database connections
4. Regularly update MySQL to latest stable version

### Performance
1. Monitor connection pool usage
2. Optimize slow queries
3. Regularly update statistics: `ANALYZE TABLE table_name`
4. Consider read replicas for high traffic

### Backup Strategy
1. Automated daily backups
2. Test restore procedures regularly
3. Store backups offsite
4. Maintain backup retention policy (30 days minimum)

## Schema Versioning

Future schema changes should be managed through migration scripts. Store migrations in `backend/migrations/` with timestamps:

```
migrations/
  ├── 20260621_initial_schema.sql
  ├── 20260622_add_farmer_category.sql
  └── 20260623_add_payment_modes.sql
```

## Additional Resources

- [MySQL 8.0 Documentation](https://dev.mysql.com/doc/refman/8.0/en/)
- [Node.js MySQL2 Driver](https://github.com/sidorares/node-mysql2)
- [Database Best Practices](https://dev.mysql.com/doc/refman/8.0/en/optimization.html)

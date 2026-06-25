-- Dairy Management Platform - Database Schema
-- MySQL 8+ Compatible

-- Drop existing tables (in reverse dependency order)
DROP TABLE IF EXISTS offline_queue;
DROP TABLE IF EXISTS notification_preferences;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS system_settings;
DROP TABLE IF EXISTS farmer_routes;
DROP TABLE IF EXISTS route_assignments;
DROP TABLE IF EXISTS routes;
DROP TABLE IF EXISTS staff;
DROP TABLE IF EXISTS purchase_order_items;
DROP TABLE IF EXISTS purchase_orders;
DROP TABLE IF EXISTS suppliers;
DROP TABLE IF EXISTS inventory_transactions;
DROP TABLE IF EXISTS inventory_items;
DROP TABLE IF EXISTS vaccinations;
DROP TABLE IF EXISTS health_records;
DROP TABLE IF EXISTS animals;
DROP TABLE IF EXISTS invoices;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS disputes;
DROP TABLE IF EXISTS quality_tests;
DROP TABLE IF EXISTS collections;
DROP TABLE IF EXISTS farmers;
DROP TABLE IF EXISTS users;

-- Users table (Admin, Manager, Tester roles)
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('Admin', 'Manager', 'Tester', 'Staff') NOT NULL DEFAULT 'Staff',
  mobile VARCHAR(15),
  is_active BOOLEAN DEFAULT TRUE,
  is_2fa_enabled BOOLEAN DEFAULT FALSE,
  two_fa_secret VARCHAR(255),
  backup_codes TEXT,
  failed_login_attempts INT DEFAULT 0,
  locked_until DATETIME,
  last_login DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Farmers table
CREATE TABLE farmers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_id VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  mobile VARCHAR(15) UNIQUE NOT NULL,
  email VARCHAR(100),
  address TEXT NOT NULL,
  village VARCHAR(100) NOT NULL,
  bank_account_number VARCHAR(255),
  bank_ifsc_code VARCHAR(20),
  bank_name VARCHAR(100),
  herd_size INT DEFAULT 0,
  kyc_document_path VARCHAR(255),
  kyc_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_farmer_id (farmer_id),
  INDEX idx_mobile (mobile),
  INDEX idx_name (name),
  INDEX idx_village (village),
  INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Collections table (milk delivery records)
CREATE TABLE collections (
  id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_id INT NOT NULL,
  collection_date DATE NOT NULL,
  session ENUM('Morning', 'Evening') NOT NULL,
  milk_type ENUM('Cow', 'Buffalo', 'Mixed') NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL,
  fat_percentage DECIMAL(5, 2) NOT NULL,
  snf_percentage DECIMAL(5, 2) NOT NULL,
  base_rate DECIMAL(10, 2) NOT NULL,
  provisional_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('Pending', 'Accepted', 'Rejected', 'Flagged', 'Disputed') DEFAULT 'Pending',
  temperature DECIMAL(5, 2),
  collected_by INT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE RESTRICT,
  FOREIGN KEY (collected_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_farmer_date (farmer_id, collection_date),
  INDEX idx_date_session (collection_date, session),
  INDEX idx_status (status),
  UNIQUE KEY unique_collection (farmer_id, collection_date, session)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Quality Tests table
CREATE TABLE quality_tests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  collection_id INT NOT NULL,
  test_type ENUM('Adulteration', 'Antibiotic', 'Temperature', 'pH', 'Alcohol') NOT NULL,
  test_result ENUM('Pass', 'Fail') NOT NULL,
  test_value VARCHAR(50),
  tested_by INT,
  test_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (tested_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_collection (collection_id),
  INDEX idx_test_type (test_type),
  INDEX idx_result (test_result)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Disputes table
CREATE TABLE disputes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  collection_id INT NOT NULL,
  quality_test_id INT,
  dispute_type ENUM('Quality Test', 'Quantity', 'Payment', 'Other') NOT NULL,
  description TEXT NOT NULL,
  submitted_by INT NOT NULL,
  status ENUM('Open', 'Under Review', 'Resolved', 'Rejected') DEFAULT 'Open',
  resolution TEXT,
  resolved_by INT,
  resolved_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE RESTRICT,
  FOREIGN KEY (quality_test_id) REFERENCES quality_tests(id) ON DELETE SET NULL,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_collection (collection_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payments table
CREATE TABLE payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_id INT NOT NULL,
  payment_period_start DATE NOT NULL,
  payment_period_end DATE NOT NULL,
  total_quantity DECIMAL(10, 2) NOT NULL,
  total_collections INT NOT NULL,
  base_amount DECIMAL(10, 2) NOT NULL,
  fat_bonus DECIMAL(10, 2) DEFAULT 0,
  snf_bonus DECIMAL(10, 2) DEFAULT 0,
  gross_amount DECIMAL(10, 2) NOT NULL,
  total_deductions DECIMAL(10, 2) DEFAULT 0,
  net_amount DECIMAL(10, 2) NOT NULL,
  payment_method ENUM('Cash', 'Bank Transfer', 'Cheque', 'Advance Payment') DEFAULT 'Bank Transfer',
  payment_status ENUM('Pending', 'Processed', 'Completed', 'Failed') DEFAULT 'Pending',
  payment_date DATE,
  transaction_reference VARCHAR(100),
  processed_by INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE RESTRICT,
  FOREIGN KEY (processed_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_farmer (farmer_id),
  INDEX idx_period (payment_period_start, payment_period_end),
  INDEX idx_status (payment_status),
  INDEX idx_payment_date (payment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Invoices table
CREATE TABLE invoices (
  id INT PRIMARY KEY AUTO_INCREMENT,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  payment_id INT NOT NULL,
  farmer_id INT NOT NULL,
  invoice_date DATE NOT NULL,
  pdf_path VARCHAR(255),
  generated_by INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE RESTRICT,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE RESTRICT,
  FOREIGN KEY (generated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_invoice_number (invoice_number),
  INDEX idx_farmer (farmer_id),
  INDEX idx_payment (payment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Animals table (herd management)
CREATE TABLE animals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_id INT NOT NULL,
  animal_id VARCHAR(50) UNIQUE NOT NULL,
  animal_type ENUM('Cow', 'Buffalo') NOT NULL,
  breed VARCHAR(50),
  date_of_birth DATE,
  gender ENUM('Male', 'Female') NOT NULL,
  tag_number VARCHAR(50),
  photo_path VARCHAR(255),
  acquisition_date DATE,
  status ENUM('Active', 'Sold', 'Deceased', 'Inactive') DEFAULT 'Active',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE RESTRICT,
  INDEX idx_farmer (farmer_id),
  INDEX idx_animal_id (animal_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Health Records table
CREATE TABLE health_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  animal_id INT NOT NULL,
  record_date DATE NOT NULL,
  record_type ENUM('Illness', 'Injury', 'Pregnancy', 'Calving', 'Routine Checkup') NOT NULL,
  description TEXT NOT NULL,
  treatment TEXT,
  veterinarian_name VARCHAR(100),
  cost DECIMAL(10, 2),
  document_path VARCHAR(255),
  follow_up_date DATE,
  recorded_by INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE,
  FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_animal (animal_id),
  INDEX idx_date (record_date),
  INDEX idx_type (record_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Vaccinations table
CREATE TABLE vaccinations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  animal_id INT NOT NULL,
  vaccine_name VARCHAR(100) NOT NULL,
  vaccination_date DATE NOT NULL,
  next_due_date DATE,
  batch_number VARCHAR(50),
  administered_by VARCHAR(100),
  cost DECIMAL(10, 2),
  notes TEXT,
  recorded_by INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (animal_id) REFERENCES animals(id) ON DELETE CASCADE,
  FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_animal (animal_id),
  INDEX idx_due_date (next_due_date),
  INDEX idx_vaccination_date (vaccination_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inventory Items table
CREATE TABLE inventory_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  item_code VARCHAR(50) UNIQUE NOT NULL,
  item_name VARCHAR(100) NOT NULL,
  category ENUM('Feed', 'Medicine', 'Equipment', 'Supplies') NOT NULL,
  unit ENUM('kg', 'liter', 'piece', 'box') NOT NULL,
  current_stock DECIMAL(10, 2) DEFAULT 0,
  reorder_level DECIMAL(10, 2) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  expiry_date DATE,
  storage_location VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_item_code (item_code),
  INDEX idx_category (category),
  INDEX idx_low_stock (current_stock, reorder_level),
  INDEX idx_expiry (expiry_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Inventory Transactions table
CREATE TABLE inventory_transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  item_id INT NOT NULL,
  transaction_type ENUM('Purchase', 'Issue', 'Return', 'Adjustment', 'Wastage') NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL,
  unit_price DECIMAL(10, 2),
  total_amount DECIMAL(10, 2),
  reference_number VARCHAR(50),
  notes TEXT,
  transaction_date DATE NOT NULL,
  recorded_by INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES inventory_items(id) ON DELETE RESTRICT,
  FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_item (item_id),
  INDEX idx_date (transaction_date),
  INDEX idx_type (transaction_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Suppliers table
CREATE TABLE suppliers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  supplier_code VARCHAR(50) UNIQUE NOT NULL,
  supplier_name VARCHAR(100) NOT NULL,
  contact_person VARCHAR(100),
  mobile VARCHAR(15),
  email VARCHAR(100),
  address TEXT,
  gst_number VARCHAR(20),
  is_preferred BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_supplier_code (supplier_code),
  INDEX idx_name (supplier_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Purchase Orders table
CREATE TABLE purchase_orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  po_number VARCHAR(50) UNIQUE NOT NULL,
  supplier_id INT NOT NULL,
  order_date DATE NOT NULL,
  expected_delivery_date DATE,
  actual_delivery_date DATE,
  total_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('Draft', 'Submitted', 'Partially Received', 'Received', 'Cancelled') DEFAULT 'Draft',
  created_by INT,
  approved_by INT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE RESTRICT,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_po_number (po_number),
  INDEX idx_supplier (supplier_id),
  INDEX idx_status (status),
  INDEX idx_order_date (order_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Purchase Order Items table
CREATE TABLE purchase_order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  po_id INT NOT NULL,
  item_id INT NOT NULL,
  quantity_ordered DECIMAL(10, 2) NOT NULL,
  quantity_received DECIMAL(10, 2) DEFAULT 0,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES inventory_items(id) ON DELETE RESTRICT,
  INDEX idx_po (po_id),
  INDEX idx_item (item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Routes table (collection routes)
CREATE TABLE routes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  route_code VARCHAR(50) UNIQUE NOT NULL,
  route_name VARCHAR(100) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_route_code (route_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Staff table
CREATE TABLE staff (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  staff_code VARCHAR(50) UNIQUE NOT NULL,
  designation VARCHAR(100),
  joining_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_staff_code (staff_code),
  INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Route Assignments table (staff to route mapping)
CREATE TABLE route_assignments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  route_id INT NOT NULL,
  staff_id INT NOT NULL,
  assigned_date DATE NOT NULL,
  session ENUM('Morning', 'Evening', 'Both') NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
  FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE,
  INDEX idx_route (route_id),
  INDEX idx_staff (staff_id),
  INDEX idx_date (assigned_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Farmer Routes table (farmer to route mapping)
CREATE TABLE farmer_routes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_id INT NOT NULL,
  route_id INT NOT NULL,
  assigned_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE,
  FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
  INDEX idx_farmer (farmer_id),
  INDEX idx_route (route_id),
  UNIQUE KEY unique_farmer_route (farmer_id, route_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notifications table
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  notification_type ENUM('PaymentIssued', 'QualityAlert', 'ScheduleUpdate', 'TrainingAnnouncement', 'SystemMaintenance', 'VaccinationReminder', 'InventoryAlert') NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  priority ENUM('Low', 'Medium', 'High', 'Urgent') DEFAULT 'Medium',
  is_read BOOLEAN DEFAULT FALSE,
  delivery_channel ENUM('InApp', 'SMS', 'WhatsApp', 'Email') NOT NULL,
  delivery_status ENUM('Pending', 'Sent', 'Failed', 'Delivered') DEFAULT 'Pending',
  sent_at DATETIME,
  read_at DATETIME,
  expires_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_type (notification_type),
  INDEX idx_read (is_read),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notification Preferences table
CREATE TABLE notification_preferences (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  notification_type ENUM('PaymentIssued', 'QualityAlert', 'ScheduleUpdate', 'TrainingAnnouncement', 'SystemMaintenance', 'VaccinationReminder', 'InventoryAlert') NOT NULL,
  in_app_enabled BOOLEAN DEFAULT TRUE,
  sms_enabled BOOLEAN DEFAULT FALSE,
  whatsapp_enabled BOOLEAN DEFAULT FALSE,
  email_enabled BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_type (user_id, notification_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit Logs table
CREATE TABLE audit_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  action ENUM('UserLogin', 'PaymentIssued', 'PaymentModified', 'FarmerDataModified', 'QualityTestApplied', 'SystemConfigChanged', 'DataExport', 'UserCreated', 'UserDeleted', 'InventoryAdjustment') NOT NULL,
  entity_type VARCHAR(50),
  entity_id INT,
  old_value TEXT,
  new_value TEXT,
  ip_address VARCHAR(45),
  user_agent TEXT,
  hash_signature VARCHAR(64),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_action (action),
  INDEX idx_created (created_at),
  INDEX idx_entity (entity_type, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- System Settings table
CREATE TABLE system_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT,
  setting_type ENUM('String', 'Number', 'Boolean', 'JSON') DEFAULT 'String',
  description TEXT,
  updated_by INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Offline Queue table (for offline sync)
CREATE TABLE offline_queue (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  operation ENUM('Create', 'Update', 'Delete') NOT NULL,
  entity_data TEXT NOT NULL,
  sync_status ENUM('Pending', 'Synced', 'Failed') DEFAULT 'Pending',
  sync_attempts INT DEFAULT 0,
  error_message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  synced_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_status (sync_status),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description) VALUES
  ('cow_base_rate', '45.00', 'Number', 'Base rate per liter for cow milk'),
  ('buffalo_base_rate', '55.00', 'Number', 'Base rate per liter for buffalo milk'),
  ('fat_threshold', '3.5', 'Number', 'Minimum fat percentage for bonus'),
  ('snf_threshold', '8.5', 'Number', 'Minimum SNF percentage for bonus'),
  ('fat_bonus_rate', '2.00', 'Number', 'Bonus per fat percentage point above threshold'),
  ('snf_bonus_rate', '1.50', 'Number', 'Bonus per SNF percentage point above threshold'),
  ('dairy_name', 'Pooja Dairy', 'String', 'Name of the dairy cooperative'),
  ('dairy_address', '', 'String', 'Dairy physical address'),
  ('dairy_contact', '', 'String', 'Dairy contact number'),
  ('dairy_email', '', 'String', 'Dairy email address'),
  ('invoice_prefix', 'KMF-INV', 'String', 'Invoice number prefix'),
  ('po_prefix', 'PO', 'String', 'Purchase order number prefix'),
  ('max_failed_logins', '5', 'Number', 'Maximum failed login attempts before lockout'),
  ('lockout_duration_minutes', '30', 'Number', 'Account lockout duration in minutes'),
  ('session_timeout_hours', '24', 'Number', 'Session timeout in hours'),
  ('enable_2fa', 'false', 'Boolean', 'Enable two-factor authentication');

-- Insert default admin user (password: admin123 - hashed with bcrypt)
INSERT INTO users (username, email, password_hash, full_name, role, is_active) VALUES
  ('admin', 'admin@poojadairy.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIYs.m9U4u', 'System Administrator', 'Admin', TRUE);


-- AADESH Real Estate – MySQL 8 schema (mirrors backend/app/models). Alembic / create_tables.py are authoritative.
CREATE DATABASE IF NOT EXISTS aadesh_real_estate CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aadesh_real_estate;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE permissions (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(80) NOT NULL UNIQUE, description VARCHAR(255));
CREATE TABLE roles (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(50) NOT NULL UNIQUE);
CREATE TABLE role_permissions (
  role_id INT NOT NULL, permission_id INT NOT NULL, PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE);
CREATE TABLE admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL, role_id INT NOT NULL, is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id));
CREATE TABLE admin_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY, admin_id INT NOT NULL, ip_address VARCHAR(64), user_agent VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, INDEX ix_admin_sessions_admin (admin_id),
  FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE);
CREATE TABLE activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY, admin_id INT NULL, action VARCHAR(60) NOT NULL, entity VARCHAR(60) NOT NULL,
  entity_id INT NULL, details JSON NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX ix_activity_admin (admin_id), INDEX ix_activity_created (created_at),
  FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE SET NULL);

CREATE TABLE property_categories (
  id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(100) NOT NULL UNIQUE, name_en VARCHAR(120) NOT NULL, name_ta VARCHAR(160),
  image_url VARCHAR(500), sort_order INT NOT NULL DEFAULT 0, is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE property_features (id INT AUTO_INCREMENT PRIMARY KEY, name_en VARCHAR(120) NOT NULL UNIQUE, name_ta VARCHAR(160));
CREATE TABLE properties (
  id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(190) NOT NULL UNIQUE, category_id INT NOT NULL,
  ownership_type ENUM('OWN_PROJECT','COMMISSION') NOT NULL DEFAULT 'COMMISSION',
  transaction_type VARCHAR(10) NOT NULL DEFAULT 'SALE', price DECIMAL(14,2) NOT NULL, area_sqft DECIMAL(12,2),
  dimensions VARCHAR(80), bedrooms INT, location VARCHAR(190) NOT NULL, district VARCHAR(100),
  latitude DECIMAL(10,7), longitude DECIMAL(10,7),
  availability ENUM('AVAILABLE','UNDER_NEGOTIATION','BOOKED','SOLD') NOT NULL DEFAULT 'AVAILABLE',
  is_published TINYINT(1) NOT NULL DEFAULT 0, is_featured TINYINT(1) NOT NULL DEFAULT 0, is_archived TINYINT(1) NOT NULL DEFAULT 0,
  owner_name VARCHAR(150), owner_phone VARCHAR(30), commission_percent DECIMAL(5,2), internal_notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX ix_properties_location (location), INDEX ix_properties_availability (availability),
  INDEX ix_properties_published (is_published), INDEX ix_prop_price (price),
  FOREIGN KEY (category_id) REFERENCES property_categories(id) ON DELETE RESTRICT);
CREATE TABLE property_translations (
  id INT AUTO_INCREMENT PRIMARY KEY, property_id INT NOT NULL, lang VARCHAR(5) NOT NULL, title VARCHAR(220) NOT NULL,
  description TEXT, UNIQUE KEY uq_prop_lang (property_id, lang), FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE);
CREATE TABLE property_media (
  id INT AUTO_INCREMENT PRIMARY KEY, property_id INT NOT NULL, url VARCHAR(500) NOT NULL, public_id VARCHAR(255),
  media_type VARCHAR(10) NOT NULL DEFAULT 'image', sort_order INT NOT NULL DEFAULT 0, INDEX ix_pm_property (property_id),
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE);
CREATE TABLE property_feature_map (
  property_id INT NOT NULL, feature_id INT NOT NULL, PRIMARY KEY (property_id, feature_id),
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
  FOREIGN KEY (feature_id) REFERENCES property_features(id) ON DELETE CASCADE);

CREATE TABLE land_projects (
  id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(190) NOT NULL UNIQUE, location VARCHAR(190) NOT NULL,
  status ENUM('UPCOMING','ONGOING','COMPLETED') NOT NULL DEFAULT 'ONGOING', master_plan_url VARCHAR(500),
  cover_image_url VARCHAR(500), approval_details VARCHAR(255), approval_verified TINYINT(1) NOT NULL DEFAULT 0,
  amenities JSON, latitude DECIMAL(10,7), longitude DECIMAL(10,7), is_published TINYINT(1) NOT NULL DEFAULT 0,
  is_featured TINYINT(1) NOT NULL DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE land_project_translations (
  id INT AUTO_INCREMENT PRIMARY KEY, project_id INT NOT NULL, lang VARCHAR(5) NOT NULL, name VARCHAR(220) NOT NULL,
  description TEXT, UNIQUE KEY uq_project_lang (project_id, lang), FOREIGN KEY (project_id) REFERENCES land_projects(id) ON DELETE CASCADE);
CREATE TABLE project_plots (
  id INT AUTO_INCREMENT PRIMARY KEY, project_id INT NOT NULL, plot_number VARCHAR(20) NOT NULL, dimensions VARCHAR(60),
  area_sqft DECIMAL(12,2), price DECIMAL(14,2), facing VARCHAR(20),
  status ENUM('AVAILABLE','UNDER_NEGOTIATION','BOOKED','SOLD') NOT NULL DEFAULT 'AVAILABLE',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_plot (project_id, plot_number), INDEX ix_plots_project (project_id), INDEX ix_plots_status (status),
  FOREIGN KEY (project_id) REFERENCES land_projects(id) ON DELETE CASCADE);
CREATE TABLE project_media (
  id INT AUTO_INCREMENT PRIMARY KEY, project_id INT NOT NULL, url VARCHAR(500) NOT NULL, public_id VARCHAR(255),
  media_type VARCHAR(10) NOT NULL DEFAULT 'image', sort_order INT NOT NULL DEFAULT 0, INDEX ix_projm_project (project_id),
  FOREIGN KEY (project_id) REFERENCES land_projects(id) ON DELETE CASCADE);

CREATE TABLE customers (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL, phone VARCHAR(30) NOT NULL, email VARCHAR(190), notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX ix_customers_phone (phone));
CREATE TABLE enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY, customer_id INT NOT NULL, enquiry_type ENUM('REAL_ESTATE','LAND_PROMOTION') NOT NULL DEFAULT 'REAL_ESTATE',
  property_id INT NULL, project_id INT NULL, interest VARCHAR(120), message TEXT,
  status ENUM('NEW','CONTACTED','FOLLOW_UP','SITE_VISIT','CLOSED_WON','CLOSED_LOST') NOT NULL DEFAULT 'NEW',
  assigned_to INT NULL, next_follow_up DATE NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, INDEX ix_enq_customer (customer_id), INDEX ix_enq_status (status),
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL,
  FOREIGN KEY (project_id) REFERENCES land_projects(id) ON DELETE SET NULL,
  FOREIGN KEY (assigned_to) REFERENCES admin_users(id) ON DELETE SET NULL);
CREATE TABLE enquiry_notes (
  id INT AUTO_INCREMENT PRIMARY KEY, enquiry_id INT NOT NULL, admin_id INT NULL, note TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, INDEX ix_notes_enquiry (enquiry_id),
  FOREIGN KEY (enquiry_id) REFERENCES enquiries(id) ON DELETE CASCADE, FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE SET NULL);
CREATE TABLE site_visits (
  id INT AUTO_INCREMENT PRIMARY KEY, enquiry_id INT NULL, customer_id INT NOT NULL, property_id INT NULL, project_id INT NULL,
  scheduled_at DATETIME NOT NULL, status ENUM('SCHEDULED','COMPLETED','CANCELLED') NOT NULL DEFAULT 'SCHEDULED', notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX ix_visits_when (scheduled_at),
  FOREIGN KEY (enquiry_id) REFERENCES enquiries(id) ON DELETE SET NULL, FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL, FOREIGN KEY (project_id) REFERENCES land_projects(id) ON DELETE SET NULL);
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY, customer_id INT NOT NULL, property_id INT NULL, plot_id INT NULL, total_amount DECIMAL(14,2) NOT NULL,
  status ENUM('PENDING','CONFIRMED','CANCELLED') NOT NULL DEFAULT 'PENDING', created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL, FOREIGN KEY (plot_id) REFERENCES project_plots(id) ON DELETE SET NULL);
CREATE TABLE booking_payments (
  id INT AUTO_INCREMENT PRIMARY KEY, booking_id INT NOT NULL, amount DECIMAL(14,2) NOT NULL, reference VARCHAR(120), proof_url VARCHAR(500),
  status ENUM('PENDING','VERIFIED','REJECTED') NOT NULL DEFAULT 'PENDING', verified_by INT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX ix_pay_booking (booking_id), FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  FOREIGN KEY (verified_by) REFERENCES admin_users(id) ON DELETE SET NULL);

CREATE TABLE website_settings (`key` VARCHAR(80) PRIMARY KEY, value TEXT, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE services (id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(100) NOT NULL UNIQUE, icon VARCHAR(60), sort_order INT NOT NULL DEFAULT 0, is_active TINYINT(1) NOT NULL DEFAULT 1);
CREATE TABLE service_translations (
  id INT AUTO_INCREMENT PRIMARY KEY, service_id INT NOT NULL, lang VARCHAR(5) NOT NULL, title VARCHAR(160) NOT NULL, description TEXT,
  UNIQUE KEY uq_service_lang (service_id, lang), FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE);
CREATE TABLE gallery (
  id INT AUTO_INCREMENT PRIMARY KEY, url VARCHAR(500) NOT NULL, public_id VARCHAR(255), caption VARCHAR(255),
  media_type VARCHAR(10) NOT NULL DEFAULT 'image', sort_order INT NOT NULL DEFAULT 0, is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY, customer_name VARCHAR(150) NOT NULL, quote_en TEXT NOT NULL, quote_ta TEXT, photo_url VARCHAR(500),
  is_sample TINYINT(1) NOT NULL DEFAULT 1, is_active TINYINT(1) NOT NULL DEFAULT 1, sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE instagram_reels (
  id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(190) NOT NULL, reel_url VARCHAR(500) NOT NULL, thumbnail_url VARCHAR(500),
  thumbnail_public_id VARCHAR(255), sort_order INT NOT NULL DEFAULT 0, is_active TINYINT(1) NOT NULL DEFAULT 1,
  show_on_home TINYINT(1) NOT NULL DEFAULT 1, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE blog_categories (id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(100) NOT NULL UNIQUE, name_en VARCHAR(120) NOT NULL, name_ta VARCHAR(160));
CREATE TABLE blogs (
  id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(190) NOT NULL UNIQUE, category_id INT NULL, cover_url VARCHAR(500), author VARCHAR(120),
  is_published TINYINT(1) NOT NULL DEFAULT 0, published_at DATETIME NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, INDEX ix_blogs_published (is_published),
  FOREIGN KEY (category_id) REFERENCES blog_categories(id) ON DELETE SET NULL);
CREATE TABLE blog_translations (
  id INT AUTO_INCREMENT PRIMARY KEY, blog_id INT NOT NULL, lang VARCHAR(5) NOT NULL, title VARCHAR(250) NOT NULL, excerpt VARCHAR(500), content TEXT,
  UNIQUE KEY uq_blog_lang (blog_id, lang), FOREIGN KEY (blog_id) REFERENCES blogs(id) ON DELETE CASCADE);
CREATE TABLE pages (
  id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(100) NOT NULL UNIQUE, is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE page_translations (
  id INT AUTO_INCREMENT PRIMARY KEY, page_id INT NOT NULL, lang VARCHAR(5) NOT NULL, title VARCHAR(220) NOT NULL, content TEXT,
  UNIQUE KEY uq_page_lang (page_id, lang), FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE);
CREATE TABLE seo_metadata (
  id INT AUTO_INCREMENT PRIMARY KEY, path VARCHAR(190) NOT NULL UNIQUE, title_en VARCHAR(200), title_ta VARCHAR(250),
  description_en VARCHAR(400), description_ta VARCHAR(500), og_image VARCHAR(500), created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(200) NOT NULL, body VARCHAR(500), link VARCHAR(200), is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, INDEX ix_notif_read (is_read), INDEX ix_notif_created (created_at));

SET FOREIGN_KEY_CHECKS = 1;
-- After creating tables run:  python seed.py  (roles, permissions, admin user, categories, services, pages)

-- ================================================================
-- NexusBoard v2 — MySQL Schema
-- Run: mysql -u root -p < database/schema.sql
-- ================================================================

CREATE DATABASE IF NOT EXISTS nexusboard_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE nexusboard_db;

-- ── Users ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100)  NOT NULL,
    last_name  VARCHAR(100)  NOT NULL,
    email      VARCHAR(255)  NOT NULL UNIQUE,
    password   VARCHAR(255)  NOT NULL,
    phone      VARCHAR(30),
    role       VARCHAR(30)   NOT NULL DEFAULT 'ROLE_USER',
    active     TINYINT(1)    NOT NULL DEFAULT 1,
    created_at DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Customer Orders ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customer_orders (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT,
    first_name   VARCHAR(100)  NOT NULL,
    last_name    VARCHAR(100)  NOT NULL,
    email        VARCHAR(255)  NOT NULL,
    phone        VARCHAR(30)   NOT NULL,
    address      VARCHAR(255)  NOT NULL,
    city         VARCHAR(100)  NOT NULL,
    state        VARCHAR(100)  NOT NULL,
    postal_code  VARCHAR(20)   NOT NULL,
    country      VARCHAR(100)  NOT NULL,
    product      VARCHAR(200)  NOT NULL,
    quantity     INT           NOT NULL DEFAULT 1,
    unit_price   DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status       VARCHAR(50)   NOT NULL DEFAULT 'Pending',
    created_by   VARCHAR(150),
    created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Dashboard Layouts ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dashboard_layouts (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     VARCHAR(100)  NOT NULL DEFAULT 'admin',
    layout_json LONGTEXT,
    created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Widgets ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS widgets (
    id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
    dashboard_id       BIGINT,
    widget_type        VARCHAR(50)  NOT NULL,
    title              VARCHAR(200),
    configuration_json LONGTEXT,
    position_x         INT DEFAULT 0,
    position_y         INT DEFAULT 0,
    width              INT DEFAULT 4,
    height             INT DEFAULT 3,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ================================================================
-- NOTE: Admin user is created automatically by DataSeeder.java
--       when Spring Boot starts. No need to insert manually.
--       Default credentials: admin@nexus.com / Admin@123
-- ================================================================

-- ── Sample Orders (inserted after tables exist) ───────────────────
-- These will be linked to user_id=1 once admin is seeded by Spring Boot
INSERT INTO customer_orders
  (user_id,first_name,last_name,email,phone,address,city,state,postal_code,country,product,quantity,unit_price,total_amount,status,created_by,created_at)
VALUES
  (1,'James','Wilson','james.wilson@email.com','+1-555-1001','101 Oak Ave','New York','NY','10001','United States','Fiber Internet 1 Gbps',2,99.99,199.98,'Completed','Mr. Michael Harris',NOW()-INTERVAL 2 DAY),
  (1,'Sophia','Chen','sophia.chen@email.com','+1-555-1002','202 Maple Dr','Los Angeles','CA','90001','United States','5G Unlimited Mobile Plan',3,49.99,149.97,'In progress','Ms. Olivia Carter',NOW()-INTERVAL 5 DAY),
  (1,'Liam','Patel','liam.patel@email.com','+1-555-1003','303 Pine St','Chicago','IL','60601','United States','Business Internet 500 Mbps',1,149.99,149.99,'Pending','Mr. Ryan Cooper',NOW()-INTERVAL 1 DAY),
  (1,'Emma','Dubois','emma.dubois@email.com','+1-555-1004','55 King St','Toronto','ON','M5A1A1','Canada','VoIP Corporate Package',5,29.99,149.95,'Completed','Mr. Lucas Martin',NOW()-INTERVAL 10 DAY),
  (1,'Noah','Smith','noah.smith@email.com','+61-4-1234-5678','12 High St','Sydney','NSW','2000','Australia','Fiber Internet 300 Mbps',1,59.99,59.99,'Pending','Mr. Michael Harris',NOW()-INTERVAL 3 DAY),
  (1,'Ava','Tan','ava.tan@email.com','+65-9123-4567','78 Orchard Rd','Singapore','Central','238839','Singapore','5G Unlimited Mobile Plan',2,45.00,90.00,'In progress','Ms. Olivia Carter',NOW()-INTERVAL 7 DAY),
  (1,'Oliver','Brown','oliver.brown@email.com','+1-555-1007','404 Elm Blvd','Houston','TX','77001','United States','Fiber Internet 1 Gbps',3,99.99,299.97,'Completed','Mr. Ryan Cooper',NOW()-INTERVAL 15 DAY),
  (1,'Isabella','Ng','isabella.ng@email.com','+852-9876-5432','10 Victoria Rd','Hong Kong','HK','999077','Hong Kong','Business Internet 500 Mbps',2,120.00,240.00,'Pending','Mr. Lucas Martin',NOW()-INTERVAL 8 DAY),
  (1,'William','Garcia','william.garcia@email.com','+1-555-1009','505 Cedar Ln','Phoenix','AZ','85001','United States','VoIP Corporate Package',10,29.99,299.90,'In progress','Mr. Michael Harris',NOW()-INTERVAL 20 DAY),
  (1,'Mia','Johnson','mia.johnson@email.com','+1-555-1010','606 Birch Ct','Seattle','WA','98101','United States','Fiber Internet 300 Mbps',4,59.99,239.96,'Completed','Ms. Olivia Carter',NOW()-INTERVAL 4 DAY);

SELECT 'Schema created successfully!' AS result;

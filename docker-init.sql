-- Livogreen Database Initialization
-- This file runs automatically when the PostgreSQL container starts for the first time.
-- It creates all required tables so the app works immediately.

CREATE TABLE IF NOT EXISTS orders (
  order_id               SERIAL PRIMARY KEY,
  order_ref              VARCHAR(20)     NOT NULL,
  full_name              VARCHAR(255)    NOT NULL,
  contact_number         VARCHAR(20)     NOT NULL,
  item_address           TEXT            NOT NULL,
  item_id                VARCHAR(255)    NOT NULL,
  total_amount           DECIMAL(10, 2)  NOT NULL,
  payment_method         VARCHAR(50)     NOT NULL,
  status                 VARCHAR(50)     NOT NULL DEFAULT 'Confirmed',
  order_date             TIMESTAMP       NOT NULL DEFAULT NOW(),
  estimated_delivery_date DATE           NOT NULL,
  email_sent             BOOLEAN         NOT NULL DEFAULT FALSE
);

-- Confirm setup
SELECT 'Livogreen database ready — orders table created.' AS status;

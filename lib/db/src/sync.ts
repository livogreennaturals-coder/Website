/**
 * lib/db/src/sync.ts — Schema Auto-Sync
 *
 * Runs at server startup to ensure all required tables exist in the connected
 * PostgreSQL database. Uses CREATE TABLE IF NOT EXISTS — safe to run every
 * time, never drops or overwrites existing data.
 *
 * No migration files. No local SQL clutter. Just connect and go.
 *
 * Call syncSchema() once before your server starts accepting requests.
 */

import { pool } from "./index";

export async function syncSchema(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        order_id                SERIAL PRIMARY KEY,
        order_ref               VARCHAR(20)    NOT NULL,
        full_name               VARCHAR(255)   NOT NULL,
        contact_number          VARCHAR(20)    NOT NULL,
        item_address            TEXT           NOT NULL,
        item_id                 VARCHAR(255)   NOT NULL,
        total_amount            DECIMAL(10, 2) NOT NULL,
        payment_method          VARCHAR(50)    NOT NULL,
        status                  VARCHAR(50)    NOT NULL DEFAULT 'Confirmed',
        order_date              TIMESTAMP      NOT NULL DEFAULT NOW(),
        estimated_delivery_date DATE           NOT NULL,
        email_sent              BOOLEAN        NOT NULL DEFAULT FALSE
      );
    `);
  } finally {
    client.release();
  }
}

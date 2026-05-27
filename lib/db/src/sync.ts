/**
 * lib/db/src/sync.ts — Schema Auto-Sync
 *
 * Runs at server startup. Creates the orders table if it doesn't exist,
 * and adds any missing columns to existing tables (safe schema evolution).
 * Never drops data, never overwrites existing rows.
 */

import { pool } from "./index";

export async function syncSchema(): Promise<void> {
  const client = await pool.connect();
  try {
    // Create table (idempotent)
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        order_id                SERIAL PRIMARY KEY,
        order_ref               VARCHAR(20)    NOT NULL DEFAULT '',
        tracking_id             VARCHAR(30),
        full_name               VARCHAR(255)   NOT NULL DEFAULT '',
        contact_number          VARCHAR(20)    NOT NULL DEFAULT '',
        item_address            TEXT           NOT NULL DEFAULT '',
        item_id                 VARCHAR(500)   NOT NULL DEFAULT '',
        total_amount            DECIMAL(10, 2) NOT NULL DEFAULT 0,
        payment_method          VARCHAR(50)    NOT NULL DEFAULT '',
        payment_status          VARCHAR(20)    NOT NULL DEFAULT 'Pending',
        razorpay_order_id       VARCHAR(100),
        status                  VARCHAR(50)    NOT NULL DEFAULT 'Confirmed',
        order_date              TIMESTAMP      NOT NULL DEFAULT NOW(),
        estimated_delivery_date DATE           NOT NULL DEFAULT CURRENT_DATE,
        email_sent              BOOLEAN        NOT NULL DEFAULT FALSE,
        awb_code                VARCHAR(100),
        tracking_url            VARCHAR(500)
      );
    `);

    // Add any columns that may be missing from older schema versions
    const cols: Array<{ name: string; def: string }> = [
      { name: "order_ref",               def: "VARCHAR(20)    NOT NULL DEFAULT ''" },
      { name: "tracking_id",             def: "VARCHAR(30)" },
      { name: "full_name",               def: "VARCHAR(255)   NOT NULL DEFAULT ''" },
      { name: "contact_number",          def: "VARCHAR(20)    NOT NULL DEFAULT ''" },
      { name: "item_address",            def: "TEXT           NOT NULL DEFAULT ''" },
      { name: "item_id",                 def: "VARCHAR(500)   NOT NULL DEFAULT ''" },
      { name: "total_amount",            def: "DECIMAL(10, 2) NOT NULL DEFAULT 0" },
      { name: "payment_method",          def: "VARCHAR(50)    NOT NULL DEFAULT ''" },
      { name: "payment_status",          def: "VARCHAR(20)    NOT NULL DEFAULT 'Pending'" },
      { name: "razorpay_order_id",       def: "VARCHAR(100)" },
      { name: "status",                  def: "VARCHAR(50)    NOT NULL DEFAULT 'Confirmed'" },
      { name: "order_date",              def: "TIMESTAMP      NOT NULL DEFAULT NOW()" },
      { name: "estimated_delivery_date", def: "DATE           NOT NULL DEFAULT CURRENT_DATE" },
      { name: "email_sent",              def: "BOOLEAN        NOT NULL DEFAULT FALSE" },
      { name: "awb_code",                def: "VARCHAR(100)" },
      { name: "tracking_url",            def: "VARCHAR(500)" },
    ];

    for (const col of cols) {
      await client.query(
        `ALTER TABLE orders ADD COLUMN IF NOT EXISTS ${col.name} ${col.def};`
      );
    }
  } finally {
    client.release();
  }
}

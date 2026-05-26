/**
 * lib/db/src/sync.ts — Schema Auto-Sync
 *
 * Runs at server startup. Creates the orders table if it doesn't exist,
 * and adds any missing columns to existing tables (safe schema evolution).
 *
 * Uses CREATE TABLE IF NOT EXISTS + ALTER TABLE ADD COLUMN IF NOT EXISTS
 * — never drops data, never overwrites existing rows.
 */

import { pool } from "./index";

export async function syncSchema(): Promise<void> {
  const client = await pool.connect();
  try {
    // Step 1: Create the table if it doesn't exist at all
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        order_id                SERIAL PRIMARY KEY,
        order_ref               VARCHAR(20)    NOT NULL DEFAULT '',
        full_name               VARCHAR(255)   NOT NULL DEFAULT '',
        contact_number          VARCHAR(20)    NOT NULL DEFAULT '',
        item_address            TEXT           NOT NULL DEFAULT '',
        item_id                 VARCHAR(255)   NOT NULL DEFAULT '',
        total_amount            DECIMAL(10, 2) NOT NULL DEFAULT 0,
        payment_method          VARCHAR(50)    NOT NULL DEFAULT '',
        status                  VARCHAR(50)    NOT NULL DEFAULT 'Confirmed',
        order_date              TIMESTAMP      NOT NULL DEFAULT NOW(),
        estimated_delivery_date DATE           NOT NULL DEFAULT CURRENT_DATE,
        email_sent              BOOLEAN        NOT NULL DEFAULT FALSE
      );
    `);

    // Step 2: Add any columns that might be missing from an older version of the table
    // This handles the case where the table already existed with a different schema.
    const columns: Array<{ name: string; definition: string }> = [
      { name: "order_ref",               definition: "VARCHAR(20)    NOT NULL DEFAULT ''" },
      { name: "full_name",               definition: "VARCHAR(255)   NOT NULL DEFAULT ''" },
      { name: "contact_number",          definition: "VARCHAR(20)    NOT NULL DEFAULT ''" },
      { name: "item_address",            definition: "TEXT           NOT NULL DEFAULT ''" },
      { name: "item_id",                 definition: "VARCHAR(255)   NOT NULL DEFAULT ''" },
      { name: "total_amount",            definition: "DECIMAL(10, 2) NOT NULL DEFAULT 0" },
      { name: "payment_method",          definition: "VARCHAR(50)    NOT NULL DEFAULT ''" },
      { name: "status",                  definition: "VARCHAR(50)    NOT NULL DEFAULT 'Confirmed'" },
      { name: "order_date",              definition: "TIMESTAMP      NOT NULL DEFAULT NOW()" },
      { name: "estimated_delivery_date", definition: "DATE           NOT NULL DEFAULT CURRENT_DATE" },
      { name: "email_sent",              definition: "BOOLEAN        NOT NULL DEFAULT FALSE" },
    ];

    for (const col of columns) {
      await client.query(
        `ALTER TABLE orders ADD COLUMN IF NOT EXISTS ${col.name} ${col.definition};`
      );
    }
  } finally {
    client.release();
  }
}

/**
 * lib/db/src/index.ts — Database Client
 *
 * Plug-and-play PostgreSQL connection via DATABASE_URL.
 * Works with any cloud provider: Supabase, Neon, AWS RDS, Replit, etc.
 *
 * SSL is enabled automatically for cloud hosts (anything that isn't localhost
 * or a Docker internal hostname). No hardcoded parameters needed — just set
 * DATABASE_URL and the connection works.
 */

import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not set. Provide a valid PostgreSQL connection string."
  );
}

// Auto-detect cloud vs local: enable SSL for any non-local host
const isLocal =
  connectionString.includes("localhost") ||
  connectionString.includes("127.0.0.1") ||
  connectionString.includes("@db:") ||      // docker-compose internal hostname
  connectionString.includes("@postgres:");  // common docker-compose service name

const pool = new Pool({
  connectionString,
  ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

export const db = drizzle(pool, { schema });
export { pool };
export * from "./schema";

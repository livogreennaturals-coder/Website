/**
 * index.ts — Server Entry Point
 *
 * Boot sequence:
 *   1. Validate PORT env var
 *   2. Run secrets sanity check — halt in production if critical secrets missing
 *   3. Sync database schema (development only; skipped in production)
 *   4. Start Express server
 */

import app from "./app";
import { logger } from "./lib/logger";
import { syncSchema } from "@workspace/db/sync";

// ── 1. PORT validation ─────────────────────────────────────────────────────────

const rawPort = process.env["PORT"];
if (!rawPort) throw new Error("PORT environment variable is required but was not provided.");

const port = Number(rawPort);
if (Number.isNaN(port) || port <= 0) throw new Error(`Invalid PORT value: "${rawPort}"`);

// ── 2. Secrets sanity check ────────────────────────────────────────────────────

const isProd = process.env.NODE_ENV === "production";

interface SecretCheck {
  key: string;
  fatal: boolean;      // true = halt server if missing (production only)
  feature: string;     // human-readable name of the feature this unlocks
}

const SECRET_CHECKS: SecretCheck[] = [
  { key: "DATABASE_URL",          fatal: true,  feature: "PostgreSQL database" },
  { key: "SESSION_SECRET",        fatal: true,  feature: "Express session security" },
  { key: "EMAIL_USER",            fatal: false, feature: "Order notification emails" },
  { key: "EMAIL_PASS",            fatal: false, feature: "Order notification emails" },
  { key: "RAZORPAY_KEY_ID",       fatal: false, feature: "Online payments (Razorpay)" },
  { key: "RAZORPAY_KEY_SECRET",   fatal: false, feature: "Online payments (Razorpay)" },
  { key: "SHIPROCKET_EMAIL",      fatal: false, feature: "Shiprocket logistics sync" },
  { key: "SHIPROCKET_PASSWORD",   fatal: false, feature: "Shiprocket logistics sync" },
];

const missing = SECRET_CHECKS.filter((s) => !process.env[s.key]);
const fatalMissing = missing.filter((s) => s.fatal);
const warnMissing = missing.filter((s) => !s.fatal);

// Log warnings for optional secrets
for (const s of warnMissing) {
  logger.warn({ key: s.key }, `Optional secret missing — feature disabled: ${s.feature}`);
}

// In production: halt immediately if any fatal secret is absent
if (isProd && fatalMissing.length > 0) {
  for (const s of fatalMissing) {
    logger.fatal({ key: s.key }, `FATAL: Required secret missing — ${s.feature}`);
  }
  logger.fatal(
    `Server startup aborted. Set the missing secrets and redeploy. ` +
    `Missing: ${fatalMissing.map((s) => s.key).join(", ")}`
  );
  process.exit(1);
}

// In development: warn about fatal missing secrets but continue
if (!isProd && fatalMissing.length > 0) {
  for (const s of fatalMissing) {
    logger.warn({ key: s.key }, `Dev warning: required secret missing — ${s.feature}`);
  }
}

// ── 3. Database schema sync (development only) ─────────────────────────────────

if (!isProd) {
  try {
    await syncSchema();
    logger.info("Database schema synced — all tables ready");
  } catch (err) {
    logger.error({ err }, "Schema sync failed — check DATABASE_URL and connectivity");
  }
} else {
  logger.info("Production mode — schema auto-sync disabled (run migrations explicitly)");
}

// ── 4. Start server ────────────────────────────────────────────────────────────

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }
  logger.info({ port, env: process.env.NODE_ENV ?? "development" }, "Server listening");
});

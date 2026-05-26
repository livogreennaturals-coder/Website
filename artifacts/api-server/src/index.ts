import app from "./app";
import { logger } from "./lib/logger";
import { syncSchema } from "@workspace/db/sync";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// Auto-sync database schema on every startup — creates tables if they don't
// exist, safe to run repeatedly (uses CREATE TABLE IF NOT EXISTS internally).
try {
  await syncSchema();
  logger.info("Database schema synced — all tables ready");
} catch (err) {
  logger.error({ err }, "Schema sync failed — check DATABASE_URL and connectivity");
  // Don't exit — server can still serve static files and show errors gracefully
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});

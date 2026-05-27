/**
 * app.ts — Express Application Setup
 *
 * Security layers applied in order:
 *   1. Helmet     — sets 11 security response headers (XSS, clickjacking, MIME sniffing, etc.)
 *   2. CORS       — restricts API access to authorised origins only
 *   3. pino-http  — structured request logging
 *   4. JSON body  — parses JSON payloads with a 1 MB size cap
 *   5. Routes     — all API routes under /api prefix
 *   6. Static     — (Docker only) serves built React app
 *
 * CORS origins allowed:
 *   - *.replit.dev  — Replit development previews
 *   - *.replit.app  — Replit deployed production domains
 *   - localhost      — local development
 *   - ALLOWED_ORIGINS env var — comma-separated list of additional origins
 *     e.g. "https://livogreen.com,https://18.x.x.x" (your AWS IP)
 */

import express, { type Express, type Request, type Response, type NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "path";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

// ── 1. Helmet — HTTP security headers ─────────────────────────────────────────

app.use(
  helmet({
    // Allow Razorpay and Replit scripts to load in browser
    contentSecurityPolicy: false,
    // Keep cross-origin resource policy relaxed for Replit iframe preview
    crossOriginEmbedderPolicy: false,
  })
);

// ── 2. CORS — restrict origins ─────────────────────────────────────────────────

const REPLIT_ORIGIN = /^https:\/\/[\w-]+(\.[\w-]+)*\.replit\.(dev|app)$/;
const LOCALHOST_ORIGIN = /^https?:\/\/localhost(:\d+)?$/;

// Parse any additional allowed origins from the environment.
// If ALLOWED_ORIGINS is empty or not set, allowAll = true (permit every origin).
const rawAllowedOrigins = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const allowAll = rawAllowedOrigins.length === 0;

const extraOrigins: RegExp[] = rawAllowedOrigins.map(
  (o) => new RegExp(`^${o.replace(/\./g, "\\.").replace(/\*/g, "[\\w-]+")}$`)
);

function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;   // server-to-server — no Origin header
  if (allowAll) return true;  // no restriction configured → permit all
  return (
    REPLIT_ORIGIN.test(origin) ||
    LOCALHOST_ORIGIN.test(origin) ||
    extraOrigins.some((re) => re.test(origin))
  );
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
      } else {
        logger.warn({ origin }, "CORS: blocked request from unauthorised origin");
        callback(new Error(`CORS: origin not allowed — ${origin}`));
      }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    maxAge: 86400, // cache preflight for 24 h
  })
);

// ── 3. Request logging ─────────────────────────────────────────────────────────

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return { id: req.id, method: req.method, url: req.url?.split("?")[0] };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  })
);

// ── 4. Body parsers (1 MB cap) ────────────────────────────────────────────────

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// ── 5. API routes ─────────────────────────────────────────────────────────────

app.use("/api", router);

// ── 6. CORS error handler ─────────────────────────────────────────────────────

app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
  if (err.message.startsWith("CORS:")) {
    res.status(403).json({ success: false, error: err.message });
    return;
  }
  next(err);
});

// ── 7. Static frontend (Docker only) ─────────────────────────────────────────

if (process.env.SERVE_STATIC === "true") {
  const staticDir = path.join(process.cwd(), "public");
  app.use(express.static(staticDir));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      res.sendFile(path.join(staticDir, "index.html"));
    } else {
      next();
    }
  });
  logger.info({ staticDir }, "Serving static frontend files");
}

export default app;

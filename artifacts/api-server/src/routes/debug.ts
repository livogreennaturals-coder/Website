/**
 * routes/debug.ts — Diagnostic Endpoint
 *
 * GET /api/debug
 * Tests email credentials and database connection independently,
 * and returns a clear pass/fail report for each.
 *
 * Use this when orders aren't saving or emails aren't sending.
 * Run: curl http://localhost:8080/api/debug
 */

import { Router } from "express";
import type { Request, Response } from "express";
import nodemailer from "nodemailer";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

const debugRouter = Router();

debugRouter.get("/debug", async (_req: Request, res: Response) => {
  const report: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  };

  // ── 1. Check environment variables ──────────────────────────────────────
  report.env = {
    EMAIL_USER: process.env.EMAIL_USER ? `✅ Set (${process.env.EMAIL_USER})` : "❌ MISSING — set EMAIL_USER secret",
    EMAIL_PASS: process.env.EMAIL_PASS
      ? `✅ Set (${process.env.EMAIL_PASS.length} chars)`
      : "❌ MISSING — set EMAIL_PASS secret",
    DATABASE_URL: process.env.DATABASE_URL
      ? `✅ Set — starts with: ${process.env.DATABASE_URL.substring(0, 20)}...`
      : "❌ MISSING — set DATABASE_URL secret",
    SERVE_STATIC: process.env.SERVE_STATIC ?? "(not set — OK for Replit)",
  };

  // ── 2. Test database connection + table existence ────────────────────────
  try {
    await db.execute(sql`SELECT 1`);
    report.database = "✅ Connected — PostgreSQL is reachable";

    // Check if the orders table exists
    const tableCheck = await db.execute(sql`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'orders'
      ) AS exists
    `);
    const tableExists = (tableCheck.rows[0] as { exists: boolean })?.exists;
    report.orders_table = tableExists
      ? "✅ orders table exists — ready to save orders"
      : "❌ orders table MISSING — this is why dbSaved is false! Run the init SQL or migrations.";

    if (!tableExists) {
      report.orders_table_fix =
        "The 'orders' table was not created. If using docker-compose, stop all containers " +
        "and run: docker-compose down -v  then  docker-compose --env-file .env.local up --build " +
        "The '-v' flag deletes the old volume so postgres re-runs the init SQL.";
    }
  } catch (err) {
    const raw = err instanceof Error ? err : { message: String(err), cause: undefined };
    const cause = (raw as unknown as { cause?: Error }).cause;
    const msg = cause?.message ?? raw.message;
    report.database = `❌ FAILED — ${msg}`;
    if (msg.includes("mongo") || msg.includes("27017")) {
      report.database_hint =
        "Your DATABASE_URL looks like a MongoDB URL. This project uses PostgreSQL. " +
        "Get a free PostgreSQL URL from https://neon.tech and update DATABASE_URL.";
    }
  }

  // ── 3. Test email (SMTP connection only — no email actually sent) ────────
  try {
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!user || !pass) {
      report.email = "❌ SKIPPED — EMAIL_USER or EMAIL_PASS not set";
    } else {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user, pass },
      });
      await transporter.verify();
      report.email = `✅ Gmail SMTP verified — ready to send from ${user}`;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    report.email = `❌ FAILED — ${msg}`;
    report.email_hint =
      "Common fixes: (1) Make sure EMAIL_PASS is a 16-char App Password from " +
      "https://myaccount.google.com/apppasswords — NOT your Gmail login password. " +
      "(2) Enable 2-Step Verification on the Gmail account first. " +
      "(3) No spaces in the app password.";
  }

  // ── 4. Overall status ────────────────────────────────────────────────────
  const dbOk = String(report.database).startsWith("✅");
  const emailOk = String(report.email).startsWith("✅");
  report.overall =
    dbOk && emailOk
      ? "✅ All systems working — orders will save to DB and send emails"
      : `⚠️ Issues found — fix the ❌ items above before placing orders`;

  res.json(report);
});

export default debugRouter;

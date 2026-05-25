/**
 * routes/orders.ts — Order API Endpoint
 *
 * Handles incoming POST /api/orders requests from the Livogreen checkout page.
 *
 * When a customer places an order, this route:
 *   1. Validates the request body (checks required fields are present)
 *   2. Generates a unique order ID (format: LG-XXXXXX)
 *   3. Saves the order to PostgreSQL database (primary storage)
 *   4. Also saves to data/orders.json (backup storage)
 *   5. Sends an email notification to bharatsingh.1232365@gmail.com
 *   6. Returns the generated order ID to the frontend for display
 *
 * Routes:
 *   POST /api/orders   → Place a new order and trigger email notification
 *   GET  /api/orders   → Retrieve all saved orders from the database
 */

import { Router } from "express";
import type { Request, Response } from "express";
import { sendOrderEmail, type OrderEmailData } from "../lib/emailService.js";
import { saveOrder, getAllOrders } from "../lib/orderStore.js";
import { saveOrderToDb, getAllOrdersFromDb } from "../lib/orderDb.js";

const ordersRouter = Router();

/**
 * POST /api/orders — Place a new order
 * Body: OrderEmailData fields (customer info, items, total, etc.)
 */
ordersRouter.post("/orders", async (req: Request, res: Response) => {
  const body = req.body as Partial<OrderEmailData>;

  // Validate required fields
  const requiredFields: (keyof OrderEmailData)[] = [
    "customerName",
    "customerEmail",
    "customerPhone",
    "address",
    "city",
    "state",
    "pincode",
    "paymentMethod",
    "items",
    "total",
  ];

  const missingFields = requiredFields.filter((field) => !body[field]);

  if (missingFields.length > 0) {
    res.status(400).json({
      success: false,
      error: `Missing required fields: ${missingFields.join(", ")}`,
    });
    return;
  }

  // Generate a unique order ID
  const orderNumber = Math.floor(100000 + Math.random() * 900000);
  const orderId = `LG-${orderNumber}`;
  const orderDate = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "long",
    timeStyle: "short",
  });

  const orderData: OrderEmailData = {
    orderId,
    orderDate,
    customerName: body.customerName!,
    customerEmail: body.customerEmail!,
    customerPhone: body.customerPhone!,
    address: body.address!,
    city: body.city!,
    state: body.state!,
    pincode: body.pincode!,
    paymentMethod: body.paymentMethod!,
    items: body.items!,
    total: body.total!,
  };

  // Send email notification (non-blocking — we still save even if email fails)
  const emailSent = await sendOrderEmail(orderData);

  // Save to PostgreSQL (primary) and JSON file (backup) in parallel
  const [dbResult, fileResult] = await Promise.allSettled([
    saveOrderToDb(orderData, emailSent),
    Promise.resolve(saveOrder(orderData, emailSent)),
  ]);

  const savedDbOrder = dbResult.status === "fulfilled" ? dbResult.value : null;
  const dbError = dbResult.status === "rejected"
    ? (() => {
        const err = dbResult.reason;
        if (err instanceof Error) {
          // Drizzle wraps the real PG error in .cause — surface both
          const cause = (err as unknown as { cause?: Error }).cause;
          return cause instanceof Error
            ? `${cause.message}` // actual PostgreSQL error (e.g. "relation does not exist")
            : err.message;
        }
        return String(err);
      })()
    : null;

  // Build a clear diagnostic message
  const diagnostics = {
    emailSent,
    dbSaved: savedDbOrder !== null,
    fileSaved: fileResult.status === "fulfilled",
    ...(dbError && { dbError: `DB failed: ${dbError}` }),
    ...(!emailSent && {
      emailError: "Email failed — run GET /api/debug to diagnose credentials",
    }),
  };

  req.log.info(diagnostics, "order result");

  res.status(201).json({
    success: true,
    orderId,
    emailSent,
    dbSaved: savedDbOrder !== null,
    message: emailSent && savedDbOrder
      ? "Order placed, saved to database, and email sent."
      : emailSent
        ? "Order placed and email sent. Database save failed — check /api/debug."
        : savedDbOrder
          ? "Order placed and saved to database. Email failed — check /api/debug."
          : "Order placed (saved to backup file). Email and database both failed — run GET /api/debug.",
    diagnostics,
    order: savedDbOrder ?? { orderId, ...orderData, emailSent },
  });
});

/**
 * GET /api/orders — Retrieve all orders from PostgreSQL (admin use)
 */
ordersRouter.get("/orders", async (_req: Request, res: Response) => {
  try {
    const dbOrders = await getAllOrdersFromDb();
    res.json({ success: true, count: dbOrders.length, orders: dbOrders });
  } catch {
    // Fallback to JSON file if DB unavailable
    const fileOrders = getAllOrders();
    res.json({ success: true, count: fileOrders.length, orders: fileOrders, source: "file" });
  }
});

export default ordersRouter;

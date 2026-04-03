/**
 * routes/orders.ts — Order API Endpoint
 *
 * Handles incoming POST /api/orders requests from the Livogreen checkout page.
 *
 * When a customer places an order, this route:
 *   1. Validates the request body (checks required fields are present)
 *   2. Generates a unique order ID (format: LG-XXXXXX)
 *   3. Saves the order to data/orders.json for permanent storage
 *   4. Sends an email notification to bharatsingh.1232365@gmail.com
 *   5. Returns the generated order ID to the frontend for display
 *
 * Routes:
 *   POST /api/orders   → Place a new order and trigger email notification
 *   GET  /api/orders   → Retrieve all saved orders (for admin review)
 */

import { Router } from "express";
import type { Request, Response } from "express";
import { sendOrderEmail, type OrderEmailData } from "../lib/emailService.js";
import { saveOrder, getAllOrders } from "../lib/orderStore.js";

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

  // Save order to JSON file
  const savedOrder = saveOrder(orderData, emailSent);

  res.status(201).json({
    success: true,
    orderId,
    emailSent,
    message: emailSent
      ? "Order placed and notification sent successfully."
      : "Order placed successfully. Email notification could not be sent — check EMAIL_USER and EMAIL_PASS secrets.",
    order: savedOrder,
  });
});

/**
 * GET /api/orders — Retrieve all orders (admin use)
 */
ordersRouter.get("/orders", (_req: Request, res: Response) => {
  const orders = getAllOrders();
  res.json({ success: true, count: orders.length, orders });
});

export default ordersRouter;

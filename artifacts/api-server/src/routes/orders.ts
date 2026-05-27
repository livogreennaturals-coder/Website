/**
 * routes/orders.ts — Order API Endpoints
 *
 *   POST /api/orders         → Place a new order
 *   GET  /api/orders         → List all orders (admin)
 *   POST /api/orders/cancel  → Cancel an order (with auto-refund if Paid)
 */

import { Router } from "express";
import type { Request, Response } from "express";
import { sendOrderEmail, type OrderEmailData } from "../lib/emailService.js";
import { saveOrder, getAllOrders } from "../lib/orderStore.js";
import {
  saveOrderToDb,
  getAllOrdersFromDb,
  cancelOrderInDb,
  markOrderRefunded,
} from "../lib/orderDb.js";
import { refundRazorpayPayment } from "../lib/razorpay.js";
import { sendCancellationNotification } from "../lib/whatsapp.js";

const ordersRouter = Router();

// ── POST /api/orders ──────────────────────────────────────────────────────────

ordersRouter.post("/orders", async (req: Request, res: Response) => {
  const body = req.body as Partial<OrderEmailData & { isOnlinePayment?: boolean }>;

  const requiredFields: (keyof OrderEmailData)[] = [
    "customerName", "customerEmail", "customerPhone",
    "address", "city", "state", "pincode",
    "paymentMethod", "items", "total",
  ];

  const missingFields = requiredFields.filter((f) => !body[f]);
  if (missingFields.length > 0) {
    res.status(400).json({
      success: false,
      error: `Missing required fields: ${missingFields.join(", ")}`,
    });
    return;
  }

  const orderNumber = Math.floor(100000 + Math.random() * 900000);
  const orderId = `LG-${orderNumber}`;
  const trackingId = `LG-ORDER-${orderNumber}`;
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

  const isOnlinePayment = body.isOnlinePayment === true;

  const emailSent = await sendOrderEmail(orderData);

  const [dbResult, fileResult] = await Promise.allSettled([
    saveOrderToDb(orderData, emailSent, isOnlinePayment),
    Promise.resolve(saveOrder(orderData, emailSent)),
  ]);

  const savedDbOrder = dbResult.status === "fulfilled" ? dbResult.value : null;
  const dbError = dbResult.status === "rejected"
    ? (dbResult.reason instanceof Error ? dbResult.reason.message : String(dbResult.reason))
    : null;

  const diagnostics = {
    emailSent,
    dbSaved: savedDbOrder !== null,
    fileSaved: fileResult.status === "fulfilled",
    ...(dbError && { dbError: `DB failed: ${dbError}` }),
    ...(!emailSent && { emailError: "Email failed — check /api/debug" }),
  };

  req.log.info({ ...diagnostics, orderId, trackingId }, "order placed");

  res.status(201).json({
    success: true,
    orderId,
    trackingId,
    emailSent,
    dbSaved: savedDbOrder !== null,
    message: emailSent && savedDbOrder
      ? "Order placed, saved to database, and email sent."
      : "Order placed successfully.",
    diagnostics,
    order: savedDbOrder ?? { orderId, trackingId, ...orderData, emailSent },
  });
});

// ── GET /api/orders ───────────────────────────────────────────────────────────

ordersRouter.get("/orders", async (_req: Request, res: Response) => {
  try {
    const dbOrders = await getAllOrdersFromDb();
    res.json({ success: true, count: dbOrders.length, orders: dbOrders });
  } catch {
    const fileOrders = getAllOrders();
    res.json({ success: true, count: fileOrders.length, orders: fileOrders, source: "file" });
  }
});

// ── POST /api/orders/cancel ───────────────────────────────────────────────────

ordersRouter.post("/orders/cancel", async (req: Request, res: Response) => {
  const { orderRef, customerPhone } = req.body as {
    orderRef?: string;
    customerPhone?: string;
  };

  if (!orderRef) {
    res.status(400).json({ success: false, error: "orderRef is required" });
    return;
  }

  // Cancel in DB — checks status internally
  const result = await cancelOrderInDb(orderRef);

  if (!result.success) {
    res.status(400).json({ success: false, error: result.reason });
    return;
  }

  const order = result.order!;
  let refundId: string | null = null;
  let refundInitiated = false;

  // Auto-refund if the order was paid online
  if (order.paymentStatus === "Paid" && order.razorpayOrderId) {
    try {
      refundId = await refundRazorpayPayment(
        order.razorpayOrderId,
        Number(order.totalAmount)
      );
      await markOrderRefunded(orderRef);
      refundInitiated = true;
      req.log.info({ orderRef, refundId }, "Razorpay refund initiated");
    } catch (err) {
      req.log.error({ err, orderRef }, "Razorpay refund failed — manual refund required");
    }
  }

  // WhatsApp cancellation notification
  const phone = customerPhone ?? order.contactNumber;
  if (phone) {
    await sendCancellationNotification({
      phone,
      customerName: order.fullName,
      orderId: orderRef,
      refundInitiated,
    });
  }

  req.log.info({ orderRef, refundInitiated }, "Order cancelled");

  res.json({
    success: true,
    orderRef,
    status: "Cancelled",
    paymentStatus: refundInitiated ? "Refunded" : order.paymentStatus,
    refundInitiated,
    refundId,
    message: refundInitiated
      ? "Order cancelled and full refund initiated to your payment method."
      : "Order cancelled successfully.",
  });
});

export default ordersRouter;

/**
 * routes/payments.ts — Razorpay Payment Routes
 *
 *   POST /api/payments/create-order
 *     Creates a Razorpay order for the given amount and orderRef.
 *     Frontend opens the Razorpay checkout modal with the returned order ID.
 *
 *   POST /api/payments/verify
 *     Verifies the Razorpay payment signature after checkout completes.
 *     On success: marks order as Paid, triggers Shiprocket sync, sends WhatsApp.
 */

import { Router } from "express";
import type { Request, Response } from "express";
import { createRazorpayOrder, verifyRazorpaySignature } from "../lib/razorpay.js";
import { updateOrderPayment, updateOrderTracking, getOrderByRef } from "../lib/orderDb.js";
import { createShiprocketShipment } from "../lib/shiprocket.js";
import { sendTrackingNotification } from "../lib/whatsapp.js";

const paymentsRouter = Router();

/**
 * POST /api/payments/create-order
 * Body: { amount: number, orderRef: string }
 */
paymentsRouter.post("/payments/create-order", async (req: Request, res: Response) => {
  const { amount, orderRef } = req.body as { amount?: number; orderRef?: string };

  if (!amount || !orderRef) {
    res.status(400).json({ success: false, error: "amount and orderRef are required" });
    return;
  }

  try {
    const order = await createRazorpayOrder(amount, orderRef);

    // Save razorpayOrderId to DB
    await updateOrderPayment(orderRef, { razorpayOrderId: order.razorpayOrderId });

    req.log.info({ orderRef, razorpayOrderId: order.razorpayOrderId }, "Razorpay order created");

    res.json({
      success: true,
      razorpayOrderId: order.razorpayOrderId,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    req.log.error({ err, orderRef }, "Razorpay order creation failed");
    res.status(500).json({ success: false, error: msg });
  }
});

/**
 * POST /api/payments/verify
 * Body: { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderRef }
 */
paymentsRouter.post("/payments/verify", async (req: Request, res: Response) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderRef } = req.body as {
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    orderRef?: string;
  };

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !orderRef) {
    res.status(400).json({ success: false, error: "Missing required payment verification fields" });
    return;
  }

  // Verify Razorpay signature
  const isValid = verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
  if (!isValid) {
    req.log.warn({ orderRef }, "Razorpay signature verification failed");
    res.status(400).json({ success: false, error: "Invalid payment signature — payment not verified" });
    return;
  }

  // Mark order as Paid in DB
  await updateOrderPayment(orderRef, {
    paymentStatus: "Paid",
    razorpayOrderId,
    status: "Confirmed",
  });

  req.log.info({ orderRef, razorpayPaymentId }, "Payment verified — triggering logistics");

  // Fetch order details for Shiprocket sync
  const order = await getOrderByRef(orderRef).catch(() => null);

  let awbCode: string | null = null;
  let trackingUrl: string | null = null;

  if (order) {
    // Trigger Shiprocket shipment creation
    const shiprocket = await createShiprocketShipment({
      orderId: order.orderRef,
      orderDate: order.orderDate.toISOString(),
      customerName: order.fullName,
      customerEmail: "",
      customerPhone: order.contactNumber,
      address: order.itemAddress,
      city: "",
      state: "",
      pincode: "",
      items: [{ name: order.itemId, quantity: 1, price: Number(order.totalAmount) }],
      totalAmount: Number(order.totalAmount),
    });

    awbCode = shiprocket.awbCode;
    trackingUrl = shiprocket.trackingUrl;

    if (awbCode || trackingUrl) {
      await updateOrderTracking(orderRef, { awbCode, trackingUrl });

      // Send WhatsApp tracking notification
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 4);
      const estimatedDelivery = deliveryDate.toLocaleDateString("en-IN", { dateStyle: "long" });

      await sendTrackingNotification({
        phone: order.contactNumber,
        customerName: order.fullName,
        orderId: orderRef,
        trackingId: order.trackingId ?? orderRef,
        trackingUrl: trackingUrl ?? "",
        estimatedDelivery,
      });
    }
  }

  res.json({
    success: true,
    orderRef,
    paymentStatus: "Paid",
    awbCode,
    trackingUrl,
    message: "Payment verified and order confirmed.",
  });
});

export default paymentsRouter;

/**
 * lib/razorpay.ts — Razorpay Payment Gateway Helper
 *
 * Wraps Razorpay SDK calls for order creation, signature verification, and refunds.
 * Reads credentials from env: RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
 *
 * Set these in Replit Secrets or your .env.docker file.
 */

import crypto from "crypto";
import Razorpay from "razorpay";

function getRazorpayClient(): Razorpay {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    throw new Error(
      "Razorpay credentials not set. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to environment secrets."
    );
  }

  return new Razorpay({ key_id, key_secret });
}

/**
 * Creates a Razorpay order for the given amount (in INR paise).
 * amount should be in paise (₹299 → 29900)
 */
export async function createRazorpayOrder(
  amountInRupees: number,
  receipt: string
): Promise<{ razorpayOrderId: string; amount: number; currency: string }> {
  const client = getRazorpayClient();
  const order = await client.orders.create({
    amount: Math.round(amountInRupees * 100), // paise
    currency: "INR",
    receipt,
    payment_capture: true,
  });

  return {
    razorpayOrderId: order.id,
    amount: Number(order.amount),
    currency: order.currency,
  };
}

/**
 * Verifies the Razorpay payment signature after checkout.
 * Returns true if the signature is valid (payment is genuine).
 */
export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) throw new Error("RAZORPAY_KEY_SECRET not set");

  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  return expectedSignature === razorpaySignature;
}

/**
 * Initiates a full refund for a given payment ID.
 * Called automatically when a paid order is cancelled.
 */
export async function refundRazorpayPayment(
  razorpayPaymentId: string,
  amountInRupees: number
): Promise<string> {
  const client = getRazorpayClient();
  const refund = await client.payments.refund(razorpayPaymentId, {
    amount: Math.round(amountInRupees * 100),
    speed: "normal",
    notes: { reason: "Customer cancelled order" },
  });
  return refund.id;
}

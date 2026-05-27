/**
 * lib/shiprocket.ts — Shiprocket Logistics Integration
 *
 * Authenticates with Shiprocket and creates shipments automatically when
 * an order is confirmed (COD) or paid (online).
 *
 * Required env vars:
 *   SHIPROCKET_EMAIL    — your Shiprocket account email
 *   SHIPROCKET_PASSWORD — your Shiprocket account password
 *
 * Returns awb_code (courier tracking number) and tracking_url.
 */

import { logger } from "./logger.js";

const SHIPROCKET_API = "https://apiv2.shiprocket.in/v1/external";

let cachedToken: string | null = null;
let tokenExpiry: number = 0;

/**
 * Authenticates with Shiprocket and returns a JWT token.
 * Token is cached for 9 hours (Shiprocket tokens expire in 10 hours).
 */
async function getShiprocketToken(): Promise<string> {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Shiprocket credentials missing. Set SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD."
    );
  }

  // Return cached token if still valid
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const res = await fetch(`${SHIPROCKET_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Shiprocket auth failed: ${text}`);
  }

  const data = await res.json() as { token: string };
  cachedToken = data.token;
  tokenExpiry = Date.now() + 9 * 60 * 60 * 1000; // 9 hours
  return cachedToken;
}

export interface ShiprocketOrderInput {
  orderId: string;        // LG-XXXXXX
  orderDate: string;      // ISO date string
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  totalAmount: number;
}

export interface ShiprocketResult {
  awbCode: string | null;
  trackingUrl: string | null;
  shiprocketOrderId: string | null;
}

/**
 * Creates a Shiprocket shipment for the given order.
 * Returns awb_code and tracking_url if assignment succeeds.
 */
export async function createShiprocketShipment(
  order: ShiprocketOrderInput
): Promise<ShiprocketResult> {
  try {
    const token = await getShiprocketToken();

    const payload = {
      order_id: order.orderId,
      order_date: new Date().toISOString().split("T")[0],
      pickup_location: "Primary",
      channel_id: "",
      billing_customer_name: order.customerName,
      billing_last_name: "",
      billing_address: order.address,
      billing_city: order.city,
      billing_pincode: order.pincode,
      billing_state: order.state,
      billing_country: "India",
      billing_email: order.customerEmail,
      billing_phone: order.customerPhone,
      shipping_is_billing: true,
      order_items: order.items.map((item) => ({
        name: item.name,
        sku: item.name.toLowerCase().replace(/\s+/g, "-"),
        units: item.quantity,
        selling_price: item.price,
        discount: 0,
        tax: 0,
        hsn: "",
      })),
      payment_method: "Prepaid",
      shipping_charges: 0,
      giftwrap_charges: 0,
      transaction_charges: 0,
      total_discount: 0,
      sub_total: order.totalAmount,
      length: 15,
      breadth: 10,
      height: 5,
      weight: 0.3,
    };

    const res = await fetch(`${SHIPROCKET_API}/orders/create/adhoc`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json() as {
      order_id?: number;
      shipment_id?: number;
      awb_code?: string;
      tracking_url?: string;
    };

    logger.info({ orderId: order.orderId, data }, "Shiprocket order created");

    return {
      awbCode: data.awb_code ?? null,
      trackingUrl: data.tracking_url
        ? `https://shiprocket.co/tracking/${data.awb_code}`
        : null,
      shiprocketOrderId: data.order_id ? String(data.order_id) : null,
    };
  } catch (err) {
    logger.warn({ err }, "Shiprocket sync failed — order saved, shipping not synced");
    return { awbCode: null, trackingUrl: null, shiprocketOrderId: null };
  }
}

/**
 * lib/whatsapp.ts — WhatsApp Business Notification Helper
 *
 * Sends structured WhatsApp template messages via Interakt or AISENSY.
 * Falls back gracefully if credentials aren't set.
 *
 * Required env vars (pick ONE provider):
 *   INTERAKT_API_KEY   — Interakt API key (https://app.interakt.ai)
 *   AISENSY_API_KEY    — AISENSY API key (https://aisensy.com)
 *
 * Template names must match approved templates in your WhatsApp Business account.
 */

import { logger } from "./logger.js";

const INTERAKT_URL = "https://api.interakt.ai/v1/public/message/";
const AISENSY_URL  = "https://backend.aisensy.com/direct-apis/t1/messages";

function getWhatsAppProvider(): "interakt" | "aisensy" | null {
  if (process.env.INTERAKT_API_KEY) return "interakt";
  if (process.env.AISENSY_API_KEY) return "aisensy";
  return null;
}

/**
 * Sends a "Order Confirmed + Tracking" WhatsApp message to the customer.
 * Template variables: customerName, trackingId, trackingUrl, estimatedDelivery
 */
export async function sendTrackingNotification(params: {
  phone: string;
  customerName: string;
  orderId: string;
  trackingId: string;
  trackingUrl: string;
  estimatedDelivery: string;
}): Promise<boolean> {
  const provider = getWhatsAppProvider();
  if (!provider) {
    logger.warn("WhatsApp not configured — set INTERAKT_API_KEY or AISENSY_API_KEY");
    return false;
  }

  try {
    if (provider === "interakt") {
      const res = await fetch(INTERAKT_URL, {
        method: "POST",
        headers: {
          Authorization: `Basic ${process.env.INTERAKT_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          countryCode: "+91",
          phoneNumber: params.phone.replace(/\D/g, "").slice(-10),
          callbackData: params.orderId,
          type: "Template",
          template: {
            name: "order_tracking_update",
            languageCode: "en",
            bodyValues: [
              params.customerName,
              params.trackingId,
              params.trackingUrl,
              params.estimatedDelivery,
            ],
          },
        }),
      });
      return res.ok;
    }

    if (provider === "aisensy") {
      const res = await fetch(AISENSY_URL, {
        method: "POST",
        headers: {
          "X-AiSensy-Api-Key": process.env.AISENSY_API_KEY!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey: process.env.AISENSY_API_KEY,
          campaignName: "order_tracking_update",
          destination: params.phone.replace(/\D/g, "").slice(-10),
          userName: params.customerName,
          templateParams: [
            params.customerName,
            params.trackingId,
            params.trackingUrl,
            params.estimatedDelivery,
          ],
          source: "livogreen-api",
          media: {},
        }),
      });
      return res.ok;
    }
  } catch (err) {
    logger.warn({ err }, "WhatsApp tracking notification failed");
  }
  return false;
}

/**
 * Sends a "Order Cancelled / Refund Initiated" WhatsApp message to the customer.
 */
export async function sendCancellationNotification(params: {
  phone: string;
  customerName: string;
  orderId: string;
  refundInitiated: boolean;
}): Promise<boolean> {
  const provider = getWhatsAppProvider();
  if (!provider) return false;

  try {
    if (provider === "interakt") {
      const res = await fetch(INTERAKT_URL, {
        method: "POST",
        headers: {
          Authorization: `Basic ${process.env.INTERAKT_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          countryCode: "+91",
          phoneNumber: params.phone.replace(/\D/g, "").slice(-10),
          callbackData: params.orderId,
          type: "Template",
          template: {
            name: "order_cancellation",
            languageCode: "en",
            bodyValues: [
              params.customerName,
              params.orderId,
              params.refundInitiated ? "A full refund has been initiated to your payment method." : "",
            ],
          },
        }),
      });
      return res.ok;
    }

    if (provider === "aisensy") {
      const res = await fetch(AISENSY_URL, {
        method: "POST",
        headers: {
          "X-AiSensy-Api-Key": process.env.AISENSY_API_KEY!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey: process.env.AISENSY_API_KEY,
          campaignName: "order_cancellation",
          destination: params.phone.replace(/\D/g, "").slice(-10),
          userName: params.customerName,
          templateParams: [
            params.customerName,
            params.orderId,
            params.refundInitiated ? "A full refund has been initiated." : "",
          ],
          source: "livogreen-api",
          media: {},
        }),
      });
      return res.ok;
    }
  } catch (err) {
    logger.warn({ err }, "WhatsApp cancellation notification failed");
  }
  return false;
}

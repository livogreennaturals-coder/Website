/**
 * lib/emailService.ts — Nodemailer Email Service
 *
 * Configures and exports a sendOrderEmail() function that sends a full
 * order summary email to the store owner (bharatsingh.1232365@gmail.com)
 * whenever a customer places an order on the Livogreen website.
 *
 * Email credentials are read from environment variables:
 *   EMAIL_USER  — Gmail address used as the sender (e.g. livogreen@gmail.com)
 *   EMAIL_PASS  — Gmail App Password (NOT your regular Gmail password)
 *                 Generate one at: https://myaccount.google.com/apppasswords
 *
 * The email contains:
 *   - Order number, date, and customer contact details
 *   - Full list of ordered items with quantities and prices
 *   - Order total and payment method
 *   - Shipping address
 */

import nodemailer from "nodemailer";

// Recipient email for order notifications.
// Set STORE_OWNER_EMAIL secret to override, otherwise defaults to the sender (EMAIL_USER).
const STORE_OWNER_EMAIL =
  process.env["STORE_OWNER_EMAIL"] ??
  process.env["EMAIL_USER"] ??
  "livogreen.naturals@gmail.com";

export interface OrderEmailData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    size?: string;
  }>;
  total: number;
  orderDate: string;
}

/**
 * Creates and returns a Nodemailer transport configured for Gmail SMTP.
 * Falls back gracefully if credentials are not yet set up.
 */
function createTransporter() {
  const emailUser = process.env["EMAIL_USER"];
  const emailPass = process.env["EMAIL_PASS"];

  if (!emailUser || !emailPass) {
    throw new Error(
      "Email credentials not configured. Please set EMAIL_USER and EMAIL_PASS environment secrets.",
    );
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
}

/**
 * Builds a clean, readable HTML email body for the order summary.
 */
function buildOrderEmailHtml(order: OrderEmailData): string {
  const itemRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">
          ${item.name}${item.size ? ` (${item.size})` : ""}
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">
          ${item.quantity}
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">
          ₹${item.price * item.quantity}
        </td>
      </tr>
    `,
    )
    .join("");

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
      <div style="background-color: #2E7D32; padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">🌿 Livogreen</h1>
        <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">
          New Order Received — ${order.orderDate}
        </p>
      </div>

      <div style="padding: 24px; background: #f9f9f9;">
        <h2 style="color: #2E7D32; margin-top: 0;">Order #${order.orderId}</h2>

        <table style="width: 100%; background: white; border-radius: 8px; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 12px 16px; font-weight: bold; width: 40%; background: #f0f7f0; border-bottom: 1px solid #eee;">Customer Name</td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #eee;">${order.customerName}</td>
          </tr>
          <tr>
            <td style="padding: 12px 16px; font-weight: bold; background: #f0f7f0; border-bottom: 1px solid #eee;">Email</td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #eee;">${order.customerEmail}</td>
          </tr>
          <tr>
            <td style="padding: 12px 16px; font-weight: bold; background: #f0f7f0; border-bottom: 1px solid #eee;">Phone</td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #eee;">${order.customerPhone}</td>
          </tr>
          <tr>
            <td style="padding: 12px 16px; font-weight: bold; background: #f0f7f0; border-bottom: 1px solid #eee;">Shipping Address</td>
            <td style="padding: 12px 16px;">${order.address}, ${order.city}, ${order.state} — ${order.pincode}</td>
          </tr>
          <tr>
            <td style="padding: 12px 16px; font-weight: bold; background: #f0f7f0;">Payment Method</td>
            <td style="padding: 12px 16px;">${order.paymentMethod}</td>
          </tr>
        </table>

        <h3 style="color: #333; margin-bottom: 8px;">Ordered Items</h3>
        <table style="width: 100%; background: white; border-radius: 8px; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f0f7f0;">
              <th style="padding: 10px; text-align: left; color: #2E7D32;">Product</th>
              <th style="padding: 10px; text-align: center; color: #2E7D32;">Qty</th>
              <th style="padding: 10px; text-align: right; color: #2E7D32;">Amount</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding: 14px 10px; font-weight: bold; text-align: right; font-size: 16px;">
                Total
              </td>
              <td style="padding: 14px 10px; font-weight: bold; font-size: 18px; color: #2E7D32; text-align: right;">
                ₹${order.total}
              </td>
            </tr>
          </tfoot>
        </table>

        <p style="font-size: 12px; color: #888; text-align: center;">
          This notification was automatically sent by the Livogreen website order system.
        </p>
      </div>
    </div>
  `;
}

/**
 * Sends the full order summary email to the Livogreen store owner.
 * Returns true if the email was sent successfully, false otherwise.
 */
export async function sendOrderEmail(order: OrderEmailData): Promise<boolean> {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"Livogreen Orders" <${process.env["EMAIL_USER"]}>`,
      to: STORE_OWNER_EMAIL,
      subject: `🛍️ New Order #${order.orderId} — ₹${order.total} from ${order.customerName}`,
      html: buildOrderEmailHtml(order),
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Failed to send order email:", error);
    return false;
  }
}

/**
 * lib/orderDb.ts — PostgreSQL Order Storage (Drizzle ORM)
 *
 * Saves every Livogreen order to the PostgreSQL database table `orders`.
 * This is the production-grade, permanent storage for all customer orders.
 *
 * Schema mirrors the SQL provided:
 *   order_id, full_name, contact_number, item_address, item_id,
 *   total_amount, payment_method, status, order_date, estimated_delivery_date
 *
 * Functions exported:
 *   saveOrderToDb(order, emailSent) → Inserts a new order row, returns the saved record
 *   getAllOrdersFromDb()            → Returns all orders sorted by newest first
 */

import { db, ordersTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import type { OrderEmailData } from "./emailService.js";

/**
 * Calculates the estimated delivery date — 4 days from today (Indian standard).
 */
function getEstimatedDeliveryDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 4);
  return date.toISOString().split("T")[0]; // Returns "YYYY-MM-DD"
}

/**
 * Builds a single comma-separated item_id string from cart items.
 * e.g. "Moringa Powder (250g) x2, Makhana (100g) x1"
 */
function buildItemId(items: OrderEmailData["items"]): string {
  return items
    .map((item) => {
      const size = item.size ? ` (${item.size})` : "";
      return `${item.name}${size} x${item.quantity}`;
    })
    .join(", ");
}

/**
 * Inserts a new order into the PostgreSQL orders table.
 */
export async function saveOrderToDb(
  order: OrderEmailData,
  emailSent: boolean
) {
  const [saved] = await db
    .insert(ordersTable)
    .values({
      orderRef: order.orderId,
      fullName: order.customerName,
      contactNumber: order.customerPhone,
      itemAddress: `${order.address}, ${order.city}, ${order.state} - ${order.pincode}`,
      itemId: buildItemId(order.items),
      totalAmount: String(order.total),
      paymentMethod: order.paymentMethod,
      status: "Confirmed",
      estimatedDeliveryDate: getEstimatedDeliveryDate(),
      emailSent,
    })
    .returning();

  return saved;
}

/**
 * Returns all orders from the database, newest first.
 */
export async function getAllOrdersFromDb() {
  return db.select().from(ordersTable).orderBy(desc(ordersTable.orderDate));
}

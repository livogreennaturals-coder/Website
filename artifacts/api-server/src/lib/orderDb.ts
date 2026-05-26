/**
 * lib/orderDb.ts — PostgreSQL Order Storage (Drizzle ORM)
 *
 * Saves every Livogreen order to the PostgreSQL orders table.
 *
 * Functions exported:
 *   saveOrderToDb(order, emailSent) → Inserts a new order row, returns the saved record
 *   getAllOrdersFromDb()            → Returns all orders sorted by newest first
 */

import { db, ordersTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import type { OrderEmailData } from "./emailService.js";

function getEstimatedDeliveryDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 4);
  return date.toISOString().split("T")[0]!;
}

function buildItemId(items: OrderEmailData["items"]): string {
  return items
    .map((item) => {
      const size = item.size ? ` (${item.size})` : "";
      return `${item.name}${size} x${item.quantity}`;
    })
    .join(", ");
}

/**
 * Extracts the deepest useful error message from a Drizzle/pg error chain.
 * Drizzle wraps the real PostgreSQL error inside .cause — we dig it out.
 */
function extractPgError(err: unknown): string {
  if (!(err instanceof Error)) return String(err);

  // Walk the cause chain to find the deepest error
  let current: Error = err;
  const messages: string[] = [err.message];

  while ((current as unknown as { cause?: unknown }).cause instanceof Error) {
    current = (current as unknown as { cause: Error }).cause;
    messages.push(current.message);
    // pg error objects also have a 'code' property (e.g. '42P01' = undefined_table)
    const pgCode = (current as unknown as { code?: string }).code;
    if (pgCode) {
      const hints: Record<string, string> = {
        "42P01": "Table 'orders' does not exist — schema sync may have failed at startup",
        "42703": "Column does not exist — your DB has an outdated schema. Drop the orders table in Supabase and restart the server to recreate it.",
        "23502": "NOT NULL constraint violation — a required field is missing in the insert",
        "23505": "Unique constraint violation — duplicate order reference",
        "28P01": "Authentication failed — wrong DATABASE_URL password",
        "3D000": "Database does not exist — check DATABASE_URL database name",
      };
      const hint = hints[pgCode];
      return hint
        ? `[PG ${pgCode}] ${current.message} — FIX: ${hint}`
        : `[PG ${pgCode}] ${current.message}`;
    }
  }

  // If no cause chain, return all messages joined
  return [...new Set(messages)].join(" → ");
}

export async function saveOrderToDb(
  order: OrderEmailData,
  emailSent: boolean
) {
  try {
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
  } catch (err) {
    throw new Error(extractPgError(err));
  }
}

export async function getAllOrdersFromDb() {
  return db.select().from(ordersTable).orderBy(desc(ordersTable.orderDate));
}

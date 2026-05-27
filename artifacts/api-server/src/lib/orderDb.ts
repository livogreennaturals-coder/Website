/**
 * lib/orderDb.ts — PostgreSQL Order Storage (Drizzle ORM)
 *
 * Functions:
 *   saveOrderToDb          → Insert new order row
 *   getAllOrdersFromDb      → Return all orders (admin)
 *   getOrderByRef          → Lookup a single order by orderRef
 *   updateOrderPayment     → Update paymentStatus / razorpayOrderId / status
 *   updateOrderTracking    → Save awbCode + trackingUrl from Shiprocket
 *   cancelOrderInDb        → Mark order as Cancelled, return order data for refund
 */

import { db, ordersTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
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

function generateTrackingId(orderRef: string): string {
  const num = orderRef.replace("LG-", "");
  return `LG-ORDER-${num}`;
}

function extractPgError(err: unknown): string {
  if (!(err instanceof Error)) return String(err);
  let current: Error = err;
  while ((current as unknown as { cause?: unknown }).cause instanceof Error) {
    current = (current as unknown as { cause: Error }).cause;
    const pgCode = (current as unknown as { code?: string }).code;
    if (pgCode) {
      const hints: Record<string, string> = {
        "42P01": "Table 'orders' does not exist — restart the server to auto-create it",
        "42703": "Column missing — your DB schema is outdated. Restart to sync.",
        "23502": "NOT NULL constraint — a required field is empty",
        "23505": "Duplicate entry — order reference already exists",
      };
      return hints[pgCode] ?? `[PG ${pgCode}] ${current.message}`;
    }
  }
  return err.message;
}

// ── Insert ─────────────────────────────────────────────────────────────────────

export async function saveOrderToDb(
  order: OrderEmailData,
  emailSent: boolean,
  isOnlinePayment = false
) {
  try {
    const trackingId = generateTrackingId(order.orderId);
    const [saved] = await db
      .insert(ordersTable)
      .values({
        orderRef: order.orderId,
        trackingId,
        fullName: order.customerName,
        contactNumber: order.customerPhone,
        itemAddress: `${order.address}, ${order.city}, ${order.state} - ${order.pincode}`,
        itemId: buildItemId(order.items),
        totalAmount: String(order.total),
        paymentMethod: order.paymentMethod,
        paymentStatus: isOnlinePayment ? "Pending" : "Pending",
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

// ── Read ───────────────────────────────────────────────────────────────────────

export async function getAllOrdersFromDb() {
  return db.select().from(ordersTable).orderBy(desc(ordersTable.orderDate));
}

export async function getOrderByRef(orderRef: string) {
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.orderRef, orderRef));
  return order ?? null;
}

// ── Update ─────────────────────────────────────────────────────────────────────

export async function updateOrderPayment(
  orderRef: string,
  fields: {
    paymentStatus?: string;
    razorpayOrderId?: string;
    status?: string;
  }
) {
  await db
    .update(ordersTable)
    .set({
      ...(fields.paymentStatus && { paymentStatus: fields.paymentStatus }),
      ...(fields.razorpayOrderId && { razorpayOrderId: fields.razorpayOrderId }),
      ...(fields.status && { status: fields.status }),
    })
    .where(eq(ordersTable.orderRef, orderRef));
}

export async function updateOrderTracking(
  orderRef: string,
  fields: { awbCode: string | null; trackingUrl: string | null }
) {
  await db
    .update(ordersTable)
    .set({
      ...(fields.awbCode && { awbCode: fields.awbCode }),
      ...(fields.trackingUrl && { trackingUrl: fields.trackingUrl }),
      status: "Shipped",
    })
    .where(eq(ordersTable.orderRef, orderRef));
}

// ── Cancel ─────────────────────────────────────────────────────────────────────

const CANCELLABLE_STATUSES = new Set(["Confirmed", "Pending"]);
const NON_CANCELLABLE = new Set(["Shipped", "Dispatched", "Delivered", "Cancelled"]);

export async function cancelOrderInDb(orderRef: string): Promise<{
  success: boolean;
  reason?: string;
  order?: typeof ordersTable.$inferSelect;
}> {
  const order = await getOrderByRef(orderRef);

  if (!order) {
    return { success: false, reason: "Order not found" };
  }
  if (NON_CANCELLABLE.has(order.status)) {
    return {
      success: false,
      reason: `Order cannot be cancelled — current status is "${order.status}"`,
    };
  }
  if (!CANCELLABLE_STATUSES.has(order.status)) {
    return { success: false, reason: `Order status "${order.status}" is not cancellable` };
  }

  await db
    .update(ordersTable)
    .set({ status: "Cancelled" })
    .where(eq(ordersTable.orderRef, orderRef));

  return { success: true, order };
}

export async function markOrderRefunded(orderRef: string) {
  await db
    .update(ordersTable)
    .set({ paymentStatus: "Refunded" })
    .where(eq(ordersTable.orderRef, orderRef));
}

/**
 * schema/orders.ts — Orders Table Definition
 *
 * Columns:
 *   order_id              — Auto-incrementing primary key
 *   order_ref             — Livogreen order reference (LG-XXXXXX)
 *   tracking_id           — Customer-facing tracking ID (LG-ORDER-XXXXX)
 *   full_name             — Customer name
 *   contact_number        — Customer phone
 *   item_address          — Full shipping address (flat string)
 *   item_id               — Product list (flat string)
 *   total_amount          — Order total in INR
 *   payment_method        — "Cash on Delivery" or "Online Payment"
 *   payment_status        — Pending | Paid | Refunded
 *   razorpay_order_id     — Razorpay order ID (for online payments)
 *   status                — Confirmed → Shipped → Delivered | Cancelled
 *   order_date            — Timestamp when order was placed
 *   estimated_delivery_date — Expected delivery date
 *   email_sent            — Whether notification email was sent
 *   awb_code              — Courier AWB/tracking number (from Shiprocket)
 *   tracking_url          — Live courier tracking link (from Shiprocket)
 */

import {
  pgTable, serial, varchar, text, decimal,
  timestamp, date, boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ordersTable = pgTable("orders", {
  orderId:               serial("order_id").primaryKey(),
  orderRef:              varchar("order_ref",          { length: 20  }).notNull(),
  trackingId:            varchar("tracking_id",        { length: 30  }),
  fullName:              varchar("full_name",           { length: 255 }).notNull(),
  contactNumber:         varchar("contact_number",      { length: 20  }).notNull(),
  itemAddress:           text("item_address").notNull(),
  itemId:                varchar("item_id",             { length: 500 }).notNull(),
  totalAmount:           decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod:         varchar("payment_method",      { length: 50  }).notNull(),
  paymentStatus:         varchar("payment_status",      { length: 20  }).notNull().default("Pending"),
  razorpayOrderId:       varchar("razorpay_order_id",  { length: 100 }),
  status:                varchar("status",              { length: 50  }).notNull().default("Confirmed"),
  orderDate:             timestamp("order_date").defaultNow().notNull(),
  estimatedDeliveryDate: date("estimated_delivery_date").notNull(),
  emailSent:             boolean("email_sent").notNull().default(false),
  awbCode:               varchar("awb_code",            { length: 100 }),
  trackingUrl:           varchar("tracking_url",        { length: 500 }),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ orderId: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;

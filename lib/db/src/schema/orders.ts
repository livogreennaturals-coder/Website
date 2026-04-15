/**
 * schema/orders.ts — Orders Table Definition
 *
 * PostgreSQL table for storing all Livogreen customer orders.
 * This is the permanent, production-grade storage for every order placed.
 *
 * Table columns match the SQL schema requested:
 *   order_id              — Auto-incrementing primary key
 *   full_name             — Customer's full name
 *   contact_number        — Customer's phone number
 *   item_address          — Full shipping address
 *   item_id               — Product identifier / name
 *   total_amount          — Order total in INR
 *   payment_method        — "Cash on Delivery" or "Online Payment"
 *   status                — Order lifecycle: Confirmed → Shipped → Delivered
 *   order_date            — Timestamp when order was placed
 *   estimated_delivery_date — Expected delivery date (3–5 days from order)
 *   email_sent            — Whether the notification email was delivered
 *   order_ref             — Livogreen order reference (e.g. LG-123456)
 */

import { pgTable, serial, varchar, text, decimal, timestamp, date, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ordersTable = pgTable("orders", {
  orderId: serial("order_id").primaryKey(),
  orderRef: varchar("order_ref", { length: 20 }).notNull(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  contactNumber: varchar("contact_number", { length: 20 }).notNull(),
  itemAddress: text("item_address").notNull(),
  itemId: varchar("item_id", { length: 255 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(),
  status: varchar("status", { length: 50 }).notNull().default("Confirmed"),
  orderDate: timestamp("order_date").defaultNow().notNull(),
  estimatedDeliveryDate: date("estimated_delivery_date").notNull(),
  emailSent: boolean("email_sent").notNull().default(false),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ orderId: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;

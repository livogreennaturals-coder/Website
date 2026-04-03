/**
 * lib/orderStore.ts — JSON File-Based Order Storage
 *
 * Saves every Livogreen order to a local JSON file (data/orders.json)
 * so orders are never lost even after the server restarts.
 *
 * This is a simple, file-based storage solution — no database required.
 * Each order is saved with a unique order ID and a timestamp.
 *
 * Functions exported:
 *   saveOrder(order)  → Appends an order to the JSON file
 *   getAllOrders()    → Returns all saved orders as an array
 *
 * The orders file is stored at: artifacts/api-server/data/orders.json
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import type { OrderEmailData } from "./emailService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Path to the orders JSON file (created automatically if it doesn't exist)
const DATA_DIR = path.join(__dirname, "../../data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

export interface StoredOrder extends OrderEmailData {
  savedAt: string;
  emailSent: boolean;
}

/**
 * Ensures the data directory and orders.json file exist.
 * Called automatically before any read/write operation.
 */
function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, "[]", "utf-8");
  }
}

/**
 * Reads and returns all saved orders from the JSON file.
 */
export function getAllOrders(): StoredOrder[] {
  ensureDataDir();
  try {
    const raw = fs.readFileSync(ORDERS_FILE, "utf-8");
    return JSON.parse(raw) as StoredOrder[];
  } catch {
    return [];
  }
}

/**
 * Appends a new order to the JSON file.
 * @param order - The order data to save
 * @param emailSent - Whether the notification email was successfully sent
 */
export function saveOrder(order: OrderEmailData, emailSent: boolean): StoredOrder {
  ensureDataDir();

  const storedOrder: StoredOrder = {
    ...order,
    savedAt: new Date().toISOString(),
    emailSent,
  };

  const existingOrders = getAllOrders();
  existingOrders.push(storedOrder);

  fs.writeFileSync(ORDERS_FILE, JSON.stringify(existingOrders, null, 2), "utf-8");

  return storedOrder;
}

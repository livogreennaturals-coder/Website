/**
 * pages/MyOrdersPage.tsx — Customer Order History (/my-orders)
 *
 * Displays all orders the customer has placed on this device.
 * Orders are stored in localStorage on checkout completion.
 *
 * Features:
 *   - Shows order status badge (Confirmed, Shipped, Delivered, Cancelled)
 *   - Shows payment status badge (Pending, Paid, Refunded)
 *   - Shows tracking ID and AWB code with live tracking link
 *   - "Cancel Order" button — visible only if status is Confirmed or Pending
 *   - Auto-refund message if a paid order is cancelled
 */

import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Package, ExternalLink, X, CheckCircle2, Truck, Clock } from "lucide-react";

function getApiUrl(): string {
  return (import.meta.env.VITE_API_URL as string | undefined) ?? "/api";
}

interface StoredOrder {
  orderRef: string;
  trackingId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  items: Array<{ name: string; quantity: number; price: number; size?: string }>;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  date: string;
  awbCode?: string | null;
  trackingUrl?: string | null;
}

const STATUS_STYLES: Record<string, string> = {
  Confirmed:  "bg-blue-100 text-blue-700",
  Shipped:    "bg-indigo-100 text-indigo-700",
  Dispatched: "bg-purple-100 text-purple-700",
  Delivered:  "bg-green-100 text-green-700",
  Cancelled:  "bg-red-100 text-red-700",
  Pending:    "bg-yellow-100 text-yellow-700",
};

const PAYMENT_STYLES: Record<string, string> = {
  Pending:  "bg-yellow-50 text-yellow-600 border border-yellow-200",
  Paid:     "bg-green-50 text-green-700 border border-green-200",
  Refunded: "bg-orange-50 text-orange-600 border border-orange-200",
};

const CANCELLABLE_STATUSES = new Set(["Confirmed", "Pending"]);

function StatusIcon({ status }: { status: string }) {
  if (status === "Delivered") return <CheckCircle2 className="w-4 h-4" />;
  if (status === "Shipped" || status === "Dispatched") return <Truck className="w-4 h-4" />;
  if (status === "Cancelled") return <X className="w-4 h-4" />;
  return <Clock className="w-4 h-4" />;
}

export function MyOrdersPage() {
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [cancellingRef, setCancellingRef] = useState<string | null>(null);
  const [cancelResult, setCancelResult] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem("livogreen_orders");
      if (raw) setOrders(JSON.parse(raw) as StoredOrder[]);
    } catch {
      setOrders([]);
    }
  }, []);

  async function handleCancel(order: StoredOrder) {
    if (!window.confirm(`Cancel order ${order.orderRef}? This cannot be undone.`)) return;
    setCancellingRef(order.orderRef);

    try {
      const res = await fetch(`${getApiUrl()}/orders/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderRef: order.orderRef,
          customerPhone: order.customerPhone,
        }),
      });

      const data = await res.json() as {
        success: boolean;
        status?: string;
        paymentStatus?: string;
        refundInitiated?: boolean;
        message?: string;
        error?: string;
      };

      if (data.success) {
        const msg = data.refundInitiated
          ? "Cancelled — refund initiated ✅"
          : "Cancelled successfully";
        setCancelResult((prev) => ({ ...prev, [order.orderRef]: msg }));

        // Update localStorage
        const updated = orders.map((o) =>
          o.orderRef === order.orderRef
            ? {
                ...o,
                status: data.status ?? "Cancelled",
                paymentStatus: data.paymentStatus ?? o.paymentStatus,
              }
            : o
        );
        setOrders(updated);
        localStorage.setItem("livogreen_orders", JSON.stringify(updated));
      } else {
        setCancelResult((prev) => ({ ...prev, [order.orderRef]: data.error ?? "Cancellation failed" }));
      }
    } catch {
      setCancelResult((prev) => ({ ...prev, [order.orderRef]: "Network error — try again" }));
    } finally {
      setCancellingRef(null);
    }
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-lg">
        <Package className="w-16 h-16 text-muted-foreground mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-3">No Orders Yet</h1>
        <p className="text-muted-foreground mb-8">
          Your order history will appear here after you place your first order.
        </p>
        <Button size="lg" asChild>
          <Link href="/products">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-bold mb-2">My Orders</h1>
      <p className="text-muted-foreground mb-8">{orders.length} order{orders.length !== 1 ? "s" : ""} placed on this device</p>

      <div className="space-y-6">
        {orders.map((order) => {
          const canCancel = CANCELLABLE_STATUSES.has(order.status);
          const isCancelling = cancellingRef === order.orderRef;
          const resultMsg = cancelResult[order.orderRef];

          return (
            <div key={order.orderRef} className="border rounded-2xl p-6 bg-card shadow-sm">
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    {new Date(order.date).toLocaleDateString("en-IN", { dateStyle: "long" })}
                  </p>
                  <p className="font-bold text-lg">{order.orderRef}</p>
                  {order.trackingId && (
                    <p className="text-xs text-muted-foreground">
                      Tracking ID: <span className="font-mono font-semibold text-primary">{order.trackingId}</span>
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[order.status] ?? "bg-muted text-muted-foreground"}`}>
                    <StatusIcon status={order.status} /> {order.status}
                  </span>
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${PAYMENT_STYLES[order.paymentStatus] ?? "bg-muted text-muted-foreground"}`}>
                    {order.paymentMethod === "Cash on Delivery" ? "COD" : order.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2 mb-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-foreground">
                      {item.name}{item.size ? ` (${item.size})` : ""} × {item.quantity}
                    </span>
                    <span className="font-medium">₹{item.price * item.quantity}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-bold border-t pt-2 mt-2">
                  <span>Total</span>
                  <span>₹{order.total}</span>
                </div>
              </div>

              {/* Tracking info */}
              {(order.awbCode || order.trackingUrl) && (
                <div className="bg-primary/5 rounded-xl p-4 mb-4 text-sm space-y-1">
                  <p className="font-semibold text-primary flex items-center gap-2">
                    <Truck className="w-4 h-4" /> Shipment Tracking
                  </p>
                  {order.awbCode && (
                    <p className="text-muted-foreground">
                      AWB Code: <span className="font-mono font-semibold text-foreground">{order.awbCode}</span>
                    </p>
                  )}
                  {order.trackingUrl && (
                    <a
                      href={order.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
                    >
                      Track Shipment <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              {/* Cancel result message */}
              {resultMsg && (
                <p className={`text-sm font-medium mb-3 ${resultMsg.includes("Cancelled") ? "text-green-600" : "text-red-600"}`}>
                  {resultMsg}
                </p>
              )}

              {/* Cancel button */}
              {canCancel && !resultMsg && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCancel(order)}
                  disabled={isCancelling}
                  className="text-destructive border-destructive/30 hover:bg-destructive/5"
                >
                  {isCancelling ? "Cancelling..." : "Cancel Order"}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

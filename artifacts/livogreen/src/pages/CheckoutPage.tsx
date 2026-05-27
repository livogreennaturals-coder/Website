/**
 * pages/CheckoutPage.tsx — Multi-Step Checkout with Razorpay
 *
 * 3-step checkout:
 *   Step 1: Shipping Details
 *   Step 2: Payment Method — Pay Online (Razorpay) or Cash on Delivery
 *   Step 3: Review & Place Order
 *
 * Online Payment Flow (Razorpay):
 *   1. POST /api/orders       → creates order record (paymentStatus: Pending)
 *   2. POST /api/payments/create-order → gets razorpay_order_id
 *   3. Razorpay checkout modal opens
 *   4. POST /api/payments/verify  → verifies signature, marks Paid
 *   5. Success screen shown
 *
 * Orders are saved to localStorage ("livogreen_orders") for My Orders page.
 */

import { useState, useRef, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { CheckCircle2, ChevronDown, Search, CreditCard, Wallet } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}
interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpayResponse) => void;
  modal?: { ondismiss?: () => void };
}
interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayInstance {
  open(): void;
}

// ─── Indian States & Cities ────────────────────────────────────────────────────

const INDIA_STATES_CITIES: Record<string, string[]> = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Tirupati", "Rajahmundry", "Kadapa"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Tawang"],
  "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tinsukia", "Tezpur"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Arrah", "Begusarai"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Durg", "Rajnandgaon"],
  "Delhi": ["New Delhi", "Dwarka", "Rohini", "Pitampura", "Shahdara", "Saket", "Lajpat Nagar", "Karol Bagh", "Noida Extension"],
  "Goa": ["Panaji", "Vasco da Gama", "Margao", "Mapusa", "Ponda"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Gandhinagar", "Anand", "Bharuch"],
  "Haryana": ["Faridabad", "Gurugram", "Panipat", "Ambala", "Hisar", "Rohtak", "Karnal", "Sonipat", "Yamunanagar"],
  "Himachal Pradesh": ["Shimla", "Manali", "Dharamshala", "Solan", "Mandi", "Baddi", "Kullu"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh", "Deoghar"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubli", "Mangaluru", "Belagavi", "Ballari", "Davangere", "Kalaburagi"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Palakkad", "Alappuzha", "Kannur"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna", "Ratlam"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Aurangabad", "Solapur", "Amravati", "Kolhapur", "Navi Mumbai"],
  "Manipur": ["Imphal", "Thoubal", "Bishnupur", "Churachandpur"],
  "Meghalaya": ["Shillong", "Tura", "Jowai"],
  "Mizoram": ["Aizawl", "Lunglei", "Champhai"],
  "Nagaland": ["Kohima", "Dimapur", "Mokokchung"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali", "Hoshiarpur", "Gurdaspur"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner", "Ajmer", "Bhilwara", "Alwar", "Sikar"],
  "Sikkim": ["Gangtok", "Namchi", "Gyalshing"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Vellore", "Tirupur", "Erode"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam", "Secunderabad", "Ramagundam"],
  "Tripura": ["Agartala", "Udaipur", "Dharmanagar"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Agra", "Varanasi", "Meerut", "Allahabad", "Ghaziabad", "Noida", "Mathura", "Aligarh", "Bareilly", "Moradabad", "Saharanpur", "Gorakhpur", "Firozabad", "Loni", "Greater Noida"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Roorkee", "Haldwani", "Rudrapur", "Kashipur", "Rishikesh"],
  "West Bengal": ["Kolkata", "Howrah", "Asansol", "Siliguri", "Durgapur", "Bardhaman", "Malda", "Kharagpur"],
  "Chandigarh": ["Chandigarh"],
  "Jammu & Kashmir": ["Srinagar", "Jammu", "Anantnag", "Sopore", "Baramulla"],
  "Ladakh": ["Leh", "Kargil"],
  "Puducherry": ["Puducherry", "Karaikal", "Mahe", "Yanam"],
};

const ALL_STATES = Object.keys(INDIA_STATES_CITIES).sort();

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getApiUrl(): string {
  return (import.meta.env.VITE_API_URL as string | undefined) ?? "/api";
}

function saveOrderToLocalStorage(order: {
  orderRef: string; trackingId: string; customerName: string;
  customerPhone: string; customerEmail: string;
  items: Array<{ name: string; quantity: number; price: number; size?: string }>;
  total: number; paymentMethod: string; paymentStatus: string; status: string;
}) {
  try {
    const existing = JSON.parse(localStorage.getItem("livogreen_orders") ?? "[]") as unknown[];
    existing.unshift({ ...order, date: new Date().toISOString(), awbCode: null, trackingUrl: null });
    localStorage.setItem("livogreen_orders", JSON.stringify(existing));
  } catch { /* noop */ }
}

// ─── Searchable Dropdown ───────────────────────────────────────────────────────

interface SearchableDropdownProps {
  options: string[]; value: string;
  onChange: (val: string) => void;
  placeholder: string; disabled?: boolean;
}

function SearchableDropdown({ options, value, onChange, placeholder, disabled }: SearchableDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); setQuery(""); }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));

  return (
    <div ref={ref} className="relative">
      <button
        type="button" disabled={disabled}
        onClick={() => { if (!disabled) setOpen(!open); }}
        className={`w-full flex items-center justify-between border rounded-md px-3 h-10 text-sm bg-background transition-colors
          ${disabled ? "opacity-50 cursor-not-allowed bg-muted" : "hover:border-primary cursor-pointer"}
          ${value ? "text-foreground" : "text-muted-foreground"}
          ${open ? "border-primary ring-2 ring-primary/20" : "border-input"}`}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute z-50 mt-1 w-full bg-background border border-border rounded-md shadow-lg max-h-64 flex flex-col">
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
              <input autoFocus type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..." className="w-full pl-7 pr-3 py-1.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-background" />
            </div>
          </div>
          <ul className="overflow-y-auto flex-1">
            {filtered.length === 0
              ? <li className="px-3 py-2 text-sm text-muted-foreground">No results found</li>
              : filtered.map((opt) => (
                <li key={opt} onClick={() => { onChange(opt); setOpen(false); setQuery(""); }}
                  className={`px-3 py-2 text-sm cursor-pointer hover:bg-primary/5 hover:text-primary ${opt === value ? "bg-primary/10 text-primary font-medium" : ""}`}>
                  {opt}
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Checkout Page ─────────────────────────────────────────────────────────────

export function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  // Step 1 — Shipping
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [pincodeError, setPincodeError] = useState("");

  // Step 2 — Payment
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("cod");

  const cityOptions = selectedState ? INDIA_STATES_CITIES[selectedState] ?? [] : [];

  // Load Razorpay checkout script
  useEffect(() => {
    if (document.getElementById("razorpay-script")) return;
    const script = document.createElement("script");
    script.id = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const validatePincode = (value: string) => {
    if (!/^\d{6}$/.test(value)) {
      setPincodeError("PIN code must be exactly 6 digits.");
      return false;
    }
    setPincodeError("");
    return true;
  };

  // ── Success screen ───────────────────────────────────────────────────────────
  if (isSuccess) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-lg">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Order Placed!</h1>
        <p className="text-2xl font-semibold text-primary mb-1">Order #{orderId}</p>
        {trackingId && (
          <p className="text-sm text-muted-foreground mb-2">
            Tracking ID: <span className="font-mono font-semibold text-foreground">{trackingId}</span>
          </p>
        )}
        <p className="text-base text-muted-foreground mb-8">
          Thank you, {fullName}! We will contact you on {phone} to confirm your delivery.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button size="lg" variant="outline" asChild>
            <Link href="/my-orders">View My Orders</Link>
          </Button>
          <Button size="lg" asChild>
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Button asChild><Link href="/products">Browse Products</Link></Button>
      </div>
    );
  }

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedState) { alert("Please select a State."); return; }
    if (!selectedCity) { alert("Please select a City."); return; }
    if (!validatePincode(pincode)) return;
    setStep(2);
    window.scrollTo(0, 0);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(3);
    window.scrollTo(0, 0);
  };

  // ── Place order: shared order creation logic ─────────────────────────────────
  async function createOrderInDb(isOnlinePayment: boolean): Promise<{
    orderRef: string; trackingId: string; success: boolean;
  } | null> {
    const fullAddress = [address1, address2].filter(Boolean).join(", ");
    const payload = {
      customerName: fullName,
      customerEmail: email,
      customerPhone: phone,
      address: fullAddress,
      city: selectedCity,
      state: selectedState,
      pincode,
      paymentMethod: isOnlinePayment ? "Online Payment (Razorpay)" : "Cash on Delivery",
      items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price, size: i.size })),
      total,
      isOnlinePayment,
    };

    const res = await fetch(`${getApiUrl()}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json() as { success: boolean; orderId?: string; trackingId?: string };
    if (!data.success || !data.orderId) return null;
    return { orderRef: data.orderId, trackingId: data.trackingId ?? `LG-ORDER-${data.orderId.replace("LG-", "")}`, success: true };
  }

  // ── COD place order ──────────────────────────────────────────────────────────
  const handleCodOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPlacingOrder(true);
    setPaymentError("");

    try {
      const order = await createOrderInDb(false);
      const ref = order?.orderRef ?? `LG-${Math.floor(100000 + Math.random() * 900000)}`;
      const tid = order?.trackingId ?? `LG-ORDER-${ref.replace("LG-", "")}`;

      saveOrderToLocalStorage({
        orderRef: ref, trackingId: tid, customerName: fullName,
        customerPhone: phone, customerEmail: email,
        items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price, size: i.size })),
        total, paymentMethod: "Cash on Delivery", paymentStatus: "Pending", status: "Confirmed",
      });

      setOrderId(ref);
      setTrackingId(tid);
      clearCart();
      setIsSuccess(true);
      window.scrollTo(0, 0);
    } catch {
      setPaymentError("Something went wrong. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // ── Online payment via Razorpay ──────────────────────────────────────────────
  const handleOnlinePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPlacingOrder(true);
    setPaymentError("");

    try {
      // Step 1: Create order in DB
      const order = await createOrderInDb(true);
      if (!order) throw new Error("Failed to create order — please try again.");

      // Step 2: Create Razorpay order
      const payRes = await fetch(`${getApiUrl()}/payments/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, orderRef: order.orderRef }),
      });
      const payData = await payRes.json() as {
        success: boolean; razorpayOrderId?: string;
        amount?: number; keyId?: string; error?: string;
      };

      if (!payData.success || !payData.razorpayOrderId) {
        throw new Error(payData.error ?? "Payment initialization failed. Check RAZORPAY_KEY_ID secret.");
      }

      if (!window.Razorpay) {
        throw new Error("Razorpay checkout could not load. Check your internet connection.");
      }

      // Step 3: Open Razorpay modal
      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: payData.keyId ?? "",
          amount: payData.amount ?? total * 100,
          currency: "INR",
          order_id: payData.razorpayOrderId!,
          name: "Livogreen",
          description: `Order ${order.orderRef}`,
          prefill: { name: fullName, email, contact: phone },
          theme: { color: "#16a34a" },
          modal: {
            ondismiss: () => reject(new Error("Payment cancelled by user.")),
          },
          handler: async (response: RazorpayResponse) => {
            try {
              // Step 4: Verify payment
              const verifyRes = await fetch(`${getApiUrl()}/payments/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                  orderRef: order.orderRef,
                }),
              });
              const verifyData = await verifyRes.json() as { success: boolean; error?: string };
              if (!verifyData.success) throw new Error(verifyData.error ?? "Payment verification failed");
              resolve();
            } catch (err) {
              reject(err);
            }
          },
        });
        rzp.open();
      });

      // Step 5: Show success
      saveOrderToLocalStorage({
        orderRef: order.orderRef, trackingId: order.trackingId,
        customerName: fullName, customerPhone: phone, customerEmail: email,
        items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price, size: i.size })),
        total, paymentMethod: "Online Payment (Razorpay)",
        paymentStatus: "Paid", status: "Confirmed",
      });

      setOrderId(order.orderRef);
      setTrackingId(order.trackingId);
      clearCart();
      setIsSuccess(true);
      window.scrollTo(0, 0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Payment failed. Please try again.";
      setPaymentError(msg);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handlePlaceOrder = paymentMethod === "online" ? handleOnlinePayment : handleCodOrder;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="flex flex-col lg:flex-row gap-12">
        <div className="flex-1">
          {/* Steps indicator */}
          <div className="flex items-center justify-between mb-8 pb-8 border-b">
            {["Shipping", "Payment", "Review"].map((label, index) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  step > index + 1 ? "bg-primary text-primary-foreground" :
                  step === index + 1 ? "bg-primary text-primary-foreground ring-4 ring-primary/20" :
                  "bg-muted text-muted-foreground"}`}>
                  {step > index + 1 ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
                </div>
                <span className={`text-sm font-medium ${step >= index + 1 ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
              </div>
            ))}
          </div>

          {/* ── Step 1: Shipping ── */}
          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-xl font-bold">Shipping Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input id="fullName" required placeholder="e.g. Rahul Kumar" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input id="phone" required type="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" required type="email" placeholder="rahul@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address1">Address Line 1 *</Label>
                  <Input id="address1" required placeholder="House No., Building Name" value={address1} onChange={(e) => setAddress1(e.target.value)} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address2">Address Line 2 (optional)</Label>
                  <Input id="address2" placeholder="Street, Area, Landmark" value={address2} onChange={(e) => setAddress2(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>State *</Label>
                  <SearchableDropdown options={ALL_STATES} value={selectedState}
                    onChange={(val) => { setSelectedState(val); setSelectedCity(""); }} placeholder="Select State" />
                </div>
                <div className="space-y-2">
                  <Label>City *</Label>
                  <SearchableDropdown options={cityOptions} value={selectedCity} onChange={setSelectedCity}
                    placeholder={selectedState ? "Select City" : "Select State first"} disabled={!selectedState} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pincode">PIN Code *</Label>
                  <Input id="pincode" required placeholder="e.g. 201102" maxLength={6} value={pincode}
                    onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); setPincode(v); if (v.length === 6) validatePincode(v); else setPincodeError(""); }}
                    className={pincodeError ? "border-destructive focus-visible:ring-destructive/30" : ""} />
                  {pincodeError && <p className="text-xs text-destructive">{pincodeError}</p>}
                </div>
              </div>
              <Button type="submit" size="lg" className="w-full mt-4">Continue to Payment →</Button>
            </form>
          )}

          {/* ── Step 2: Payment ── */}
          {step === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-xl font-bold">Payment Method</h2>
              <div className="space-y-4">
                {/* Pay Online (Razorpay) */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("online")}
                  className={`w-full border-2 p-5 rounded-2xl text-left transition-all ${paymentMethod === "online" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${paymentMethod === "online" ? "border-primary" : "border-muted-foreground"}`}>
                      {paymentMethod === "online" && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                    </div>
                    <CreditCard className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-base">Pay Online via Razorpay</span>
                    <span className="ml-auto text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">Recommended</span>
                  </div>
                  <p className="text-sm text-muted-foreground pl-8">
                    UPI (GPay, PhonePe, Paytm) · Credit/Debit Cards · Net Banking · Wallets
                  </p>
                  {paymentMethod === "online" && (
                    <p className="text-xs text-primary/80 mt-2 pl-8 font-medium">
                      Secure payment powered by Razorpay. Your card details are never stored.
                    </p>
                  )}
                </button>

                {/* Cash on Delivery */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`w-full border-2 p-5 rounded-2xl text-left transition-all ${paymentMethod === "cod" ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${paymentMethod === "cod" ? "border-primary" : "border-muted-foreground"}`}>
                      {paymentMethod === "cod" && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                    </div>
                    <Wallet className="w-5 h-5 text-muted-foreground" />
                    <span className="font-semibold text-base">Cash on Delivery</span>
                  </div>
                  <p className="text-sm text-muted-foreground pl-8 mt-1">Pay in cash when your order arrives.</p>
                </button>
              </div>

              <div className="flex gap-4 mt-8">
                <Button type="button" variant="outline" size="lg" onClick={() => setStep(1)}>← Back</Button>
                <Button type="submit" size="lg" className="flex-1">Review Order →</Button>
              </div>
            </form>
          )}

          {/* ── Step 3: Review ── */}
          {step === 3 && (
            <form onSubmit={handlePlaceOrder} className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <h2 className="text-xl font-bold">Review Your Order</h2>

              <div className="bg-muted/30 border rounded-xl p-6 space-y-3">
                <h3 className="font-semibold text-base">Shipping Address</h3>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p className="font-medium text-foreground">{fullName}</p>
                  <p>{address1}{address2 ? `, ${address2}` : ""}</p>
                  <p>{selectedCity}, {selectedState} — {pincode}</p>
                  <p>{phone} · {email}</p>
                </div>
              </div>

              <div className="bg-muted/30 border rounded-xl p-6 space-y-2">
                <h3 className="font-semibold text-base">Payment</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  {paymentMethod === "online"
                    ? <><CreditCard className="w-4 h-4 text-primary" /> Online Payment via Razorpay (UPI/Card/Net Banking)</>
                    : <><Wallet className="w-4 h-4" /> Cash on Delivery</>}
                </p>
              </div>

              {paymentError && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 text-sm text-destructive font-medium">
                  {paymentError}
                </div>
              )}

              <div className="flex gap-4 mt-8">
                <Button type="button" variant="outline" size="lg" onClick={() => { setPaymentError(""); setStep(2); }}>← Back</Button>
                <Button type="submit" size="lg" className="flex-1 text-lg" disabled={isPlacingOrder}>
                  {isPlacingOrder
                    ? (paymentMethod === "online" ? "Opening Payment..." : "Placing Order...")
                    : paymentMethod === "online"
                      ? `Pay ₹${total} →`
                      : `Place Order — ₹${total}`}
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* ── Order Summary sidebar ── */}
        <div className="lg:w-80 xl:w-96">
          <div className="border rounded-2xl p-6 bg-card shadow-sm sticky top-24">
            <h2 className="text-lg font-bold mb-5">Order Summary</h2>
            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div key={`${item.id}-${item.size}`} className="flex gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.name}</p>
                    {item.size && <p className="text-xs text-muted-foreground">{item.size}</p>}
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold">₹{item.price * item.quantity}</p>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>₹{total}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-green-600 font-medium">FREE</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-1 border-t">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * pages/CheckoutPage.tsx — Multi-Step Checkout Flow (/checkout)
 *
 * Walks the customer through placing an order in 3 clear steps:
 *
 *   Step 1: Delivery Details
 *     → Customer fills in their name, email, phone, address, city, pincode
 *
 *   Step 2: Payment Method
 *     → Customer chooses between UPI, Credit/Debit Card, or Cash on Delivery
 *
 *   Step 3: Order Confirmed
 *     → Thank-you screen shown after the order is placed
 *     → Cart is cleared automatically
 *
 * The current cart items and total are pulled from CartContext.
 * Note: This is a frontend demo — no actual payment gateway is integrated.
 * Orders are not submitted to a server; the confirmation screen is for UI purposes.
 */
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Link, useLocation } from "wouter";
import { CheckCircle2 } from "lucide-react";

export function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);

  // Form states
  const [paymentMethod, setPaymentMethod] = useState("upi");

  if (isSuccess) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-lg">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Order Placed Successfully!</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Thank you for choosing Livogreen. Your order ID is #LG{Math.floor(Math.random() * 100000)}. We'll send you an email with tracking details shortly.
        </p>
        <Button size="lg" asChild>
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  if (items.length === 0 && !isSuccess) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Button asChild><Link href="/products">Browse Products</Link></Button>
      </div>
    );
  }

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) setStep(step + 1);
    else {
      setIsSuccess(true);
      clearCart();
      window.scrollTo(0, 0);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="flex flex-col lg:flex-row gap-12">
        <div className="flex-1">
          {/* Steps Indicator */}
          <div className="flex items-center justify-between mb-8 pb-8 border-b">
            {['Shipping', 'Payment', 'Review'].map((label, index) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  step > index + 1 ? 'bg-primary text-primary-foreground' :
                  step === index + 1 ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {step > index + 1 ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
                </div>
                <span className={`text-sm font-medium ${step >= index + 1 ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>

          <form onSubmit={handleNext}>
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <h2 className="text-xl font-bold">Shipping Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input required placeholder="Rahul Kumar" />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input required type="tel" placeholder="+91" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Email</Label>
                    <Input required type="email" placeholder="rahul@example.com" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Address Line 1</Label>
                    <Input required placeholder="House No, Building" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Address Line 2</Label>
                    <Input placeholder="Street, Area" />
                  </div>
                  <div className="space-y-2">
                    <Label>City</Label>
                    <Input required />
                  </div>
                  <div className="space-y-2">
                    <Label>State</Label>
                    <Input required />
                  </div>
                  <div className="space-y-2">
                    <Label>PIN Code</Label>
                    <Input required />
                  </div>
                </div>
                <Button type="submit" size="lg" className="w-full mt-8">Continue to Payment</Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <h2 className="text-xl font-bold">Payment Method</h2>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                  <div className={`border p-4 rounded-xl flex flex-col gap-4 ${paymentMethod === 'upi' ? 'border-primary bg-primary/5' : ''}`}>
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="upi" id="upi" />
                      <Label htmlFor="upi" className="font-semibold text-base cursor-pointer">UPI (GPay, PhonePe, Paytm)</Label>
                    </div>
                    {paymentMethod === 'upi' && (
                      <div className="pl-7 space-y-2">
                        <Label>Enter UPI ID</Label>
                        <Input placeholder="username@upi" required />
                      </div>
                    )}
                  </div>

                  <div className={`border p-4 rounded-xl flex flex-col gap-4 ${paymentMethod === 'card' ? 'border-primary bg-primary/5' : ''}`}>
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="card" id="card" />
                      <Label htmlFor="card" className="font-semibold text-base cursor-pointer">Credit / Debit Card</Label>
                    </div>
                    {paymentMethod === 'card' && (
                      <div className="pl-7 grid grid-cols-2 gap-4">
                        <div className="col-span-2 space-y-2">
                          <Label>Card Number</Label>
                          <Input placeholder="0000 0000 0000 0000" required />
                        </div>
                        <div className="space-y-2">
                          <Label>Expiry (MM/YY)</Label>
                          <Input placeholder="MM/YY" required />
                        </div>
                        <div className="space-y-2">
                          <Label>CVV</Label>
                          <Input type="password" placeholder="123" required />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className={`border p-4 rounded-xl flex items-center space-x-3 ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : ''}`}>
                    <RadioGroupItem value="cod" id="cod" />
                    <Label htmlFor="cod" className="font-semibold text-base cursor-pointer">Cash on Delivery</Label>
                  </div>
                </RadioGroup>

                <div className="flex gap-4 mt-8">
                  <Button type="button" variant="outline" size="lg" onClick={() => setStep(1)}>Back</Button>
                  <Button type="submit" size="lg" className="flex-1">Review Order</Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <h2 className="text-xl font-bold">Review Your Order</h2>
                <div className="bg-muted/30 border rounded-xl p-6 space-y-4">
                  <h3 className="font-semibold">Shipping Address</h3>
                  <p className="text-muted-foreground text-sm">
                    Rahul Kumar<br/>
                    123 Green Street, Sector 4<br/>
                    Ghaziabad, Uttar Pradesh, 201102<br/>
                    +91 9876543210
                  </p>
                </div>
                
                <div className="bg-muted/30 border rounded-xl p-6 space-y-4">
                  <h3 className="font-semibold">Payment Method</h3>
                  <p className="text-muted-foreground text-sm uppercase">
                    {paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod}
                  </p>
                </div>

                <div className="flex gap-4 mt-8">
                  <Button type="button" variant="outline" size="lg" onClick={() => setStep(2)}>Back</Button>
                  <Button type="submit" size="lg" className="flex-1 text-lg">Place Order (₹{total})</Button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:w-96">
          <div className="bg-card border rounded-3xl p-6 sticky top-24">
            <h3 className="font-bold text-lg mb-6">Order Summary</h3>
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
              {items.map(item => (
                <div key={item.id} className="flex gap-4">
                  <img src={item.image} alt={item.name} className="w-16 h-16 rounded-md object-cover bg-muted" />
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold line-clamp-1">{item.name}</h4>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    <p className="text-sm font-bold mt-1">₹{item.price * item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="space-y-3 pt-6 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>₹{total}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-lg font-bold pt-3 border-t">
                <span>Total</span>
                <span className="text-primary">₹{total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * App.tsx — Root Application Component & Page Router
 *
 * This is the top-level component that:
 *   1. Sets up the URL router — maps each URL path to a page component
 *   2. Wraps the app with global providers (Cart state, Tooltips, Query client)
 *   3. Renders the Navbar at the top and Footer at the bottom on every page
 *
 * URL Routes defined here:
 *   /               → HomePage       (main landing page)
 *   /products        → ProductsPage   (product catalog with filters)
 *   /product/:id     → ProductDetailPage (single product detail)
 *   /contact         → ContactPage    (contact form & store info)
 *   /checkout        → CheckoutPage   (multi-step checkout flow)
 *   (anything else)  → NotFound       (404 error page)
 */
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { CartProvider } from "@/context/CartContext";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { OnboardingGuide } from "@/components/OnboardingGuide";
import { HomePage } from "@/pages/HomePage";
import { ProductsPage } from "@/pages/ProductsPage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { ContactPage } from "@/pages/ContactPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { MyOrdersPage } from "@/pages/MyOrdersPage";

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navbar />
      <OnboardingGuide />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/products" component={ProductsPage} />
          <Route path="/product/:id" component={ProductDetailPage} />
          <Route path="/contact" component={ContactPage} />
          <Route path="/checkout" component={CheckoutPage} />
          <Route path="/my-orders" component={MyOrdersPage} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <CartProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </CartProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

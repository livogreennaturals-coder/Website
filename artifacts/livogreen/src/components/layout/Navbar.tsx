/**
 * components/layout/Navbar.tsx — Top Navigation Bar
 *
 * The sticky header that appears at the top of every page on the website.
 * Includes:
 *   - Livogreen logo/brand name (links to homepage)
 *   - Desktop navigation links: Home, All Products, Contact Us
 *   - Search bar (desktop only, navigates to /products?q=...)
 *   - Cart icon button with live item count badge
 *   - Mobile hamburger menu (slides in from the left)
 *
 * The cart icon opens the CartDrawer slide-in panel.
 * The item count badge updates automatically when products are added/removed.
 *
 * Nav links, search bar, and cart icon are all ~20% larger than default
 * with semi-bold font weights for clear visibility.
 */
import { Link } from "wouter";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, Menu, Search } from "lucide-react";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { Input } from "@/components/ui/input";

export function Navbar() {
  const { itemCount, isCartOpen, setIsCartOpen } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const cartButtonRef = useRef<HTMLButtonElement>(null);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "All Products", path: "/products" },
    { name: "Contact Us", path: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">

        {/* Left: hamburger (mobile) + logo */}
        <div className="flex items-center gap-4">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden w-12 h-12">
                <Menu className="h-7 w-7" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
              <SheetHeader>
                <SheetTitle className="text-left text-lg">Navigation</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-5 mt-8">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.path}
                    className="text-xl font-semibold text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          <Link href="/" className="flex items-center gap-2">
            <span className="text-3xl font-extrabold text-primary tracking-tight">🌿 Livogreen</span>
          </Link>
        </div>

        {/* Center: nav links */}
        <nav className="hidden md:flex items-center gap-10" id="nav-links">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.path}
              id={link.name === "All Products" ? "nav-all-products" : undefined}
              className="text-lg font-semibold text-foreground/80 hover:text-primary transition-colors relative after:absolute after:bottom-[-3px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all hover:after:w-full"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Right: search + cart */}
        <div className="flex items-center gap-5">
          <div className="hidden lg:flex relative w-80">
            <Search className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
            <form action="/products" className="w-full">
              <Input
                name="q"
                type="search"
                placeholder="Search products..."
                className="w-full pl-10 h-12 rounded-full bg-muted/50 border-none focus-visible:ring-primary/30 text-base font-medium"
              />
            </form>
          </div>

          <Button
            ref={cartButtonRef}
            id="cart-icon-button"
            variant="ghost"
            size="icon"
            onClick={() => setIsCartOpen(true)}
            className="relative w-13 h-13 p-2"
          >
            <ShoppingCart className="h-8 w-8 text-foreground" />
            {itemCount > 0 && (
              <span className="absolute top-0.5 right-0.5 h-5 w-5 rounded-full bg-primary text-[11px] font-bold text-primary-foreground flex items-center justify-center">
                {itemCount}
              </span>
            )}
            <span className="sr-only">Open cart</span>
          </Button>
        </div>
      </div>

      <CartDrawer open={isCartOpen} onOpenChange={setIsCartOpen} />
    </header>
  );
}

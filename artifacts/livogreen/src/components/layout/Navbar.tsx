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
 */
import { Link } from "wouter";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, Menu, Search, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { Input } from "@/components/ui/input";

export function Navbar() {
  const { itemCount, isCartOpen, setIsCartOpen } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "All Products", path: "/products" },
    { name: "Contact Us", path: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
              <SheetHeader>
                <SheetTitle className="text-left">Navigation</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-4 mt-8">
                {navLinks.map((link) => (
                  <Link 
                    key={link.name} 
                    href={link.path}
                    className="text-lg font-medium text-foreground hover:text-primary transition-colors"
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

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.path}
              className="text-base font-semibold text-foreground/80 hover:text-primary transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden lg:flex relative w-72">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <form action="/products" className="w-full">
              <Input 
                name="q"
                type="search" 
                placeholder="Search products..." 
                className="w-full pl-9 h-10 rounded-full bg-muted/50 border-none focus-visible:ring-primary/30 text-sm"
              />
            </form>
          </div>

          <Button variant="ghost" size="icon" onClick={() => setIsCartOpen(true)} className="relative w-11 h-11">
            <ShoppingCart className="h-7 w-7 text-foreground" />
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

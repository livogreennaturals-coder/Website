/**
 * components/layout/Navbar.tsx — Top Navigation Bar
 *
 * The sticky header that appears at the top of every page on the website.
 * Includes:
 *   - Livogreen logo/brand name (links to homepage)
 *   - Desktop navigation links: Home, All Products, Contact Us
 *   - Smart search bar with live Amazon-style dropdown suggestions
 *   - Cart icon button with live item count badge
 *   - Mobile hamburger menu (slides in from the left)
 *
 * Search: As the user types, suggestions filter in real-time from the full
 * product catalog. Clicking a suggestion navigates to that product's page.
 * Pressing Enter navigates to the full search results page.
 */
import { Link, useLocation } from "wouter";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, Menu, Search, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { products } from "@/data/products";

export function Navbar() {
  const { itemCount, isCartOpen, setIsCartOpen } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [, navigate] = useLocation();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "All Products", path: "/products" },
    { name: "My Orders", path: "/my-orders" },
    { name: "Contact Us", path: "/contact" },
  ];

  // Filter products that start with or contain the search term
  const suggestions = searchTerm.trim().length > 0
    ? products
        .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .slice(0, 6)
    : [];

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchTerm.trim()) {
      setIsDropdownOpen(false);
      navigate(`/products?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  }

  function handleSuggestionClick(productId: number) {
    setSearchTerm("");
    setIsDropdownOpen(false);
    navigate(`/product/${productId}`);
  }

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    setSearchTerm(e.target.value);
    setIsDropdownOpen(true);
  }

  function handleClear() {
    setSearchTerm("");
    setIsDropdownOpen(false);
  }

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

        {/* Right: smart search + cart */}
        <div className="flex items-center gap-5">
          {/* Desktop smart search */}
          <div className="hidden lg:block relative w-80" ref={searchRef}>
            <form onSubmit={handleSearchSubmit}>
              <div className="relative">
                <Search className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onFocus={() => searchTerm.trim() && setIsDropdownOpen(true)}
                  className="w-full h-12 pl-10 pr-9 rounded-full bg-muted/50 border border-transparent focus:border-primary/30 focus:outline-none text-base font-medium transition-colors"
                  autoComplete="off"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            </form>

            {/* Dropdown suggestions */}
            {isDropdownOpen && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-4 pt-3 pb-1">
                  Suggestions
                </p>
                <ul>
                  {suggestions.map((product) => (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => handleSuggestionClick(product.id)}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-green-50 transition-colors text-left group"
                      >
                        <div className="w-9 h-9 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate group-hover:text-primary">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-400">{product.category}</p>
                        </div>
                        <span className="text-sm font-bold text-primary flex-shrink-0">
                          ₹{product.basePrice}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={handleSearchSubmit as unknown as React.MouseEventHandler}
                  className="w-full text-sm text-primary font-semibold py-3 border-t border-gray-100 hover:bg-green-50 transition-colors"
                >
                  See all results for "{searchTerm}" →
                </button>
              </div>
            )}

            {/* No results message */}
            {isDropdownOpen && searchTerm.trim().length > 0 && suggestions.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-gray-100 px-4 py-5 text-center z-50">
                <p className="text-sm text-gray-500">No products found for "<strong>{searchTerm}</strong>"</p>
              </div>
            )}
          </div>

          {/* Cart icon */}
          <Button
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

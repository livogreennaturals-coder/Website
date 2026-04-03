/**
 * pages/ProductsPage.tsx — All Products Listing Page (/products)
 *
 * Displays the full product catalog in a 3-column responsive grid.
 * Supports two ways to filter/find products:
 *
 *   1. Category filter (left sidebar) — click a category to show only those products
 *      Categories: All, Moringa Powders, Healthy Snacks, Other Supplements,
 *                  Seeds, Healthy Treats, Dehydrated Fruit Snacks
 *
 *   2. Search bar — type a product name to filter in real-time
 *
 * The active category is also read from the URL query string (?category=Seeds)
 * so that links from the homepage and footer navigate directly to a filtered view.
 *
 * Each product is rendered using the ProductCard component.
 * All product data comes from data/products.ts.
 */
import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { products } from "@/data/products";
import { ProductCard } from "@/components/shop/ProductCard";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

const CATEGORIES = ["All", "Moringa Powders", "Healthy Snacks", "Other Supplements", "Seeds", "Healthy Treats", "Dehydrated Fruit Snacks"];

export function ProductsPage() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialCategory = searchParams.get("category") || "All";
  const initialQuery = searchParams.get("q") || "";
  
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = activeCategory === "All" || product.category === activeCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters */}
        <div className={`md:w-64 flex-shrink-0 ${isMobileFiltersOpen ? 'block' : 'hidden md:block'}`}>
          <div className="sticky top-24 space-y-6">
            <div>
              <h3 className="text-lg font-bold mb-4 text-foreground">Categories</h3>
              <div className="flex flex-col gap-2">
                {CATEGORIES.map(category => (
                  <button
                    key={category}
                    onClick={() => {
                      setActiveCategory(category);
                      setIsMobileFiltersOpen(false);
                    }}
                    className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeCategory === category 
                        ? "bg-primary text-primary-foreground font-medium" 
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="mb-8 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <h1 className="text-3xl font-bold text-foreground">
              {activeCategory === "All" ? "All Products" : activeCategory}
            </h1>
            
            <div className="flex w-full sm:w-auto gap-2">
              <Button 
                variant="outline" 
                size="icon" 
                className="md:hidden shrink-0"
                onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search products..." 
                  className="pl-9 w-full bg-card"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-2xl border border-dashed">
              <h3 className="text-xl font-semibold mb-2">No products found</h3>
              <p className="text-muted-foreground">Try changing your search or category filter.</p>
              <Button 
                variant="link" 
                onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}
                className="mt-4"
              >
                Clear all filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

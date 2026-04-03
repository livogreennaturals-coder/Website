/**
 * components/shop/ProductCard.tsx — Individual Product Card
 *
 * A reusable card component that displays a single product in a grid.
 * Used on the ProductsPage and the Featured Products section of the HomePage.
 *
 * Each card shows:
 *   - Product image (clicking navigates to the product detail page)
 *   - Category badge (top-left corner of the image)
 *   - Product name and star rating
 *   - Base price and a calculated "original" price (shown as strikethrough)
 *   - "Add to Cart" button → adds the product with default size, keeps the user on the page
 *   - "Buy Now" button     → adds the product and immediately navigates to checkout
 *
 * Props:
 *   product → A single Product object from data/products.ts
 */
import { Product } from "@/data/products";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/ui/rating-stars";
import { useCart } from "@/context/CartContext";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [, setLocation] = useLocation();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      name: product.name,
      price: product.basePrice,
      image: product.image,
      quantity: 1,
      size: product.sizes?.[0]?.label,
      flavor: product.flavors?.[0]
    });
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      name: product.name,
      price: product.basePrice,
      image: product.image,
      quantity: 1,
      size: product.sizes?.[0]?.label,
      flavor: product.flavors?.[0]
    });
    setLocation("/checkout");
  };

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className="group bg-card rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-all"
    >
      <Link href={`/product/${product.id}`} className="block relative aspect-square overflow-hidden bg-muted/30">
        <img 
          src={product.image} 
          alt={product.name}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-2 left-2 bg-background/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-medium text-primary">
          {product.category}
        </div>
      </Link>
      
      <div className="p-4 space-y-3">
        <div>
          <Link href={`/product/${product.id}`}>
            <h3 className="font-semibold text-lg line-clamp-1 hover:text-primary transition-colors text-foreground">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-center gap-2 mt-1">
            <RatingStars rating={product.rating} />
            {product.reviews.length > 0 && (
              <span className="text-xs text-muted-foreground">({product.reviews.length})</span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-xl font-bold text-primary">₹{product.basePrice}</span>
          <span className="text-sm text-muted-foreground line-through">₹{Math.round(product.basePrice * 1.3)}</span>
          <span className="text-xs font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
            {Math.round(((product.basePrice * 1.3 - product.basePrice) / (product.basePrice * 1.3)) * 100)}% off
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Button variant="outline" className="w-full text-xs hover:bg-primary/5" onClick={handleAddToCart}>
            Add to Cart
          </Button>
          <Button className="w-full text-xs" onClick={handleBuyNow}>
            Buy Now
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

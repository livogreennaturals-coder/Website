/**
 * pages/ProductDetailPage.tsx — Single Product Detail Page (/product/:id)
 *
 * Displays the full details of one product when a customer clicks on it.
 * The `:id` in the URL maps to the product's `id` from data/products.ts.
 *
 * Page sections:
 *   - Product image (large)
 *   - Product name, category badge, and star rating
 *   - Price — updates live when the customer selects a different size
 *   - Size selector buttons (100g / 250g / 500g)
 *   - Quantity selector (+ and − buttons)
 *   - "Add to Cart" and "Buy Now" action buttons
 *   - Description and Benefits tab section
 *   - Customer Reviews section with a "Write a Review" form
 *     (reviews are stored in local component state — not persisted to a server)
 *
 * If a product ID in the URL doesn't match any product, a Not Found message is shown.
 */
import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { getProductById } from "@/data/products";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/ui/rating-stars";
import { useCart } from "@/context/CartContext";
import { CheckCircle2, Minus, Plus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

export function ProductDetailPage() {
  const [, params] = useRoute("/product/:id");
  const [, setLocation] = useLocation();
  const { addItem } = useCart();
  
  const product = params?.id ? getProductById(parseInt(params.id)) : null;

  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0]);
  const [selectedFlavor, setSelectedFlavor] = useState(product?.flavors?.[0]);
  const [quantity, setQuantity] = useState(1);
  const [localReviews, setLocalReviews] = useState<import("@/data/products").Review[]>([]);
  const [reviewForm, setReviewForm] = useState({ name: "", rating: 5, text: "" });

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Product not found</h2>
        <Button onClick={() => setLocation("/products")}>Back to Products</Button>
      </div>
    );
  }

  const currentPrice = selectedSize ? selectedSize.price : product.basePrice;

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      price: currentPrice,
      image: product.image,
      quantity,
      size: selectedSize?.label,
      flavor: selectedFlavor
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    setLocation("/checkout");
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.name || !reviewForm.text) {
      toast({ title: "Error", description: "Please fill all fields", variant: "destructive" });
      return;
    }
    const newReview = {
      id: Date.now(),
      name: reviewForm.name,
      rating: reviewForm.rating,
      date: new Date().toISOString().split("T")[0],
      text: reviewForm.text,
    };
    setLocalReviews(prev => [newReview, ...prev]);
    toast({ title: "Thank you!", description: "Your review has been submitted." });
    setReviewForm({ name: "", rating: 5, text: "" });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        
        {/* Product Image */}
        <div className="bg-muted/30 rounded-3xl p-8 flex items-center justify-center border border-border">
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full max-w-md object-contain mix-blend-multiply drop-shadow-2xl"
          />
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium w-fit mb-4">
            {product.category}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">{product.name}</h1>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-1">
              <RatingStars rating={product.rating} size={20} />
              <span className="text-sm font-medium ml-2">{product.rating}</span>
            </div>
            <span className="text-muted-foreground text-sm">({localReviews.length} {localReviews.length === 1 ? "review" : "reviews"})</span>
          </div>

          <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
            {product.description}
          </p>

          <div className="text-4xl font-bold text-primary mb-8">
            ₹{currentPrice}
            <span className="text-lg text-muted-foreground line-through ml-3 font-medium">
              ₹{Math.round(currentPrice * 1.3)}
            </span>
          </div>

          {/* Selections */}
          <div className="space-y-6 mb-8">
            {product.sizes && (
              <div>
                <h4 className="font-semibold mb-3">Select Size</h4>
                <div className="flex flex-wrap gap-3">
                  {product.sizes.map(size => (
                    <button
                      key={size.label}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border rounded-xl text-sm font-medium transition-all ${
                        selectedSize?.label === size.label 
                          ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20" 
                          : "border-border hover:border-primary/50 text-foreground"
                      }`}
                    >
                      {size.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.flavors && (
              <div>
                <h4 className="font-semibold mb-3">Select Flavor</h4>
                <div className="flex flex-wrap gap-3">
                  {product.flavors.map(flavor => (
                    <button
                      key={flavor}
                      onClick={() => setSelectedFlavor(flavor)}
                      className={`px-4 py-2 border rounded-xl text-sm font-medium transition-all ${
                        selectedFlavor === flavor 
                          ? "border-secondary bg-secondary/10 text-secondary ring-2 ring-secondary/20" 
                          : "border-border hover:border-secondary/50 text-foreground"
                      }`}
                    >
                      {flavor}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="font-semibold mb-3">Quantity</h4>
              <div className="flex items-center w-fit border border-border rounded-xl p-1">
                <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-12 text-center font-semibold">{quantity}</span>
                <Button variant="ghost" size="icon" onClick={() => setQuantity(quantity + 1)}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-auto">
            <Button size="lg" variant="outline" className="flex-1 h-14 text-lg" onClick={handleAddToCart}>
              Add to Cart
            </Button>
            <Button size="lg" className="flex-1 h-14 text-lg" onClick={handleBuyNow}>
              Buy Now
            </Button>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-card border rounded-3xl p-8 md:p-12 mb-16">
        <h2 className="text-2xl font-bold mb-6">Key Benefits</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {product.benefits.map((benefit, i) => (
            <div key={i} className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-accent shrink-0 mt-0.5" />
              <span className="text-lg font-medium text-foreground/80">{benefit}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-8 text-center">Customer Reviews</h2>
        
        {localReviews.length === 0 ? (
          <div className="text-center py-16 mb-12 bg-card border border-dashed rounded-2xl">
            <div className="text-5xl mb-4">★</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No Reviews Yet</h3>
            <p className="text-muted-foreground">Be the first to share your experience with this product!</p>
          </div>
        ) : (
          <div className="space-y-6 mb-12">
            {localReviews.map(review => (
              <div key={review.id} className="bg-card border rounded-2xl p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold">{review.name}</h4>
                    <RatingStars rating={review.rating} className="mt-1" />
                  </div>
                  <span className="text-sm text-muted-foreground">{new Date(review.date).toLocaleDateString()}</span>
                </div>
                <p className="text-foreground/80">{review.text}</p>
              </div>
            ))}
          </div>
        )}

        {/* Write Review */}
        <div className="bg-muted/30 border rounded-3xl p-8">
          <h3 className="text-xl font-bold mb-6">Write a Review</h3>
          <form onSubmit={submitReview} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input 
                  id="name" 
                  value={reviewForm.name} 
                  onChange={e => setReviewForm(prev => ({...prev, name: e.target.value}))} 
                  placeholder="Enter your name"
                />
              </div>
              <div className="space-y-2">
                <Label>Rating</Label>
                <div className="flex gap-2 h-10 items-center cursor-pointer">
                  {[1,2,3,4,5].map(star => (
                    <button 
                      type="button" 
                      key={star} 
                      onClick={() => setReviewForm(prev => ({...prev, rating: star}))}
                      className="hover:scale-110 transition-transform"
                    >
                      <RatingStars rating={star <= reviewForm.rating ? 1 : 0} max={1} size={24} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="review">Your Review</Label>
              <Textarea 
                id="review" 
                rows={4} 
                value={reviewForm.text}
                onChange={e => setReviewForm(prev => ({...prev, text: e.target.value}))}
                placeholder="What did you think of this product?"
              />
            </div>
            <Button type="submit">Submit Review</Button>
          </form>
        </div>
      </div>
    </div>
  );
}

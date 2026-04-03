/**
 * pages/HomePage.tsx — Main Landing Page
 *
 * The homepage users see when they visit the root URL (/).
 * Built as a series of full-width marketing sections:
 *
 *   Section 1: HeroSlider         → Auto-playing image carousel with Buy Now CTAs
 *   Section 2: Why Livogreen      → 4 trust/benefit cards (Natural, No Sugar, etc.)
 *   Section 3: Moringa Spotlight  → Feature callout for the Moringa product range
 *   Section 4: Moringa Snacks     → Side-by-side Chips & Ashwagandha product cards
 *   Section 5: Dehydrated Fruits  → Horizontal scroll slider for the new fruit category
 *   Section 6: Target Audience    → Cards showing who benefits (Kids, Gym, Office, etc.)
 *   Section 7: Featured Products  → Grid of top-rated products using ProductCard
 *   Section 8: Testimonials       → Hardcoded customer review quotes for marketing
 *   Section 9: Brand Promise      → Final full-width CTA banner
 *
 * All product data is pulled from data/products.ts.
 * The dehydrated fruit slider uses the CartContext to add items directly.
 */
import { HeroSlider } from "@/components/home/HeroSlider";
import { products } from "@/data/products";
import { ProductCard } from "@/components/shop/ProductCard";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CheckCircle2, Leaf, ShieldCheck, HeartHandshake, Zap, Dumbbell, Baby, Briefcase, Sparkles, Droplets, Sun } from "lucide-react";
import { useRef } from "react";
import { useCart } from "@/context/CartContext";
import { useLocation } from "wouter";
import { toast } from "@/hooks/use-toast";

import productMoringa from "@assets/product-moringa.png";
import productAshwagandha from "@assets/product-ashwagandha.png";
import heroKurkure from "@assets/hero-kurkure.png";

export function HomePage() {
  const featuredProducts = products.filter(p => p.featured).slice(0, 6);
  const dehyProducts = products.filter(p => p.category === "Dehydrated Fruit Snacks");
  const sliderRef = useRef<HTMLDivElement>(null);
  const { addItem } = useCart();
  const [, setLocation] = useLocation();

  return (
    <div className="w-full">
      <HeroSlider />

      {/* Section 2: Moringa Powder Spotlight */}
      <section className="py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold">
                <Leaf className="w-4 h-4" /> Pure Superfood
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-foreground">The Miracle of Moringa, <span className="text-primary">Now Delicious.</span></h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Our pure Moringa leaves are sourced from the pristine farms of Rajasthan and Tamil Nadu, harvested at peak nutrition. We cold-press and shade-dry them to preserve all vitamins and minerals, grinding them into an ultra-fine, highly potent powder.
              </p>
              <ul className="space-y-4">
                {[
                  "7x more Vitamin C than oranges",
                  "Rich in Iron and Calcium",
                  "Boosts natural energy and stamina",
                  "Available in kid-friendly flavors like Chocolate & Mango"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-primary shrink-0" />
                    <span className="font-medium text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-4">
                <Button size="lg" asChild>
                  <Link href="/products?category=Moringa+Powders">Buy Now</Link>
                </Button>
              </div>
            </div>
            <div className="flex-1 w-full relative">
              <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl relative">
                <img src={productMoringa} alt="Pure Moringa Powder" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-background rounded-2xl p-6 shadow-xl border">
                <div className="text-4xl font-black text-primary mb-1">100%</div>
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Natural Ingredients</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Ashwagandha Spotlight */}
      <section className="py-24 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row-reverse items-center gap-12">
            <div className="flex-1 space-y-6">
              <div className="inline-flex items-center gap-2 bg-secondary/10 text-secondary px-3 py-1 rounded-full text-sm font-semibold">
                <Zap className="w-4 h-4" /> Ayurvedic Power
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-foreground">Ashwagandha: <span className="text-secondary">Ancient Wisdom</span></h2>
              <h3 className="text-xl font-medium text-muted-foreground italic">"Ancient Ayurvedic wisdom, modern science confirmed."</h3>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Unleash your true potential. Our premium Ashwagandha root powder is a potent adaptogen designed to help your body manage stress, boost energy levels, and enhance mental focus naturally.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="bg-card p-4 rounded-xl shadow-sm border border-border">
                  <h4 className="font-bold text-foreground mb-1">Reduces Stress</h4>
                  <p className="text-sm text-muted-foreground">Lowers cortisol levels naturally</p>
                </div>
                <div className="bg-card p-4 rounded-xl shadow-sm border border-border">
                  <h4 className="font-bold text-foreground mb-1">Boosts Stamina</h4>
                  <p className="text-sm text-muted-foreground">Enhances athletic performance</p>
                </div>
              </div>
              <div className="pt-6">
                <Button variant="secondary" size="lg" asChild>
                  <Link href="/product/9">Buy Now</Link>
                </Button>
              </div>
            </div>
            <div className="flex-1 w-full">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-xl">
                <img src={productAshwagandha} alt="Ashwagandha Powder" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Moringa Snacks */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
              <h2 className="text-3xl md:text-5xl font-bold text-foreground">Snacking ka <span className="text-primary">Naya Tarika</span></h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                The guilt-free snack you've been waiting for. All the crunch and flavor you love, with the hidden power of Moringa inside. Perfect for kids' lunchboxes, gym goers, and those 4 PM office cravings.
              </p>
              <div className="flex flex-wrap gap-3 py-4">
                <span className="px-4 py-2 bg-muted rounded-full text-sm font-medium">Baked, Not Fried</span>
                <span className="px-4 py-2 bg-muted rounded-full text-sm font-medium">Zero Preservatives</span>
                <span className="px-4 py-2 bg-muted rounded-full text-sm font-medium">High Fiber</span>
              </div>
              <Button size="lg" asChild>
                <Link href="/products?category=Healthy+Snacks">Buy Now</Link>
              </Button>
            </div>
            <div className="flex-1 w-full">
              <div className="relative rotate-3 hover:rotate-0 transition-transform duration-500">
                <img src={heroKurkure} alt="Moringa Snacks" className="w-full rounded-3xl shadow-2xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Dehydrated Fruit Snacks Slider */}
      <section className="py-24 bg-gradient-to-br from-orange-50 via-yellow-50 to-pink-50 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-6">
            <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <Sparkles className="w-4 h-4" /> New Premium Category
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
              Dehydrated <span className="text-orange-500">Fruit Snacks</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Slow-dried to lock in 100% natural nutrition. Zero added sugar, zero preservatives — just pure, crunchy, nature-made goodness.
            </p>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {[
              { icon: <Sun className="w-4 h-4" />, label: "Slow-Dried to Lock In Nutrients" },
              { icon: <Droplets className="w-4 h-4" />, label: "Zero Added Sugar" },
              { icon: <Leaf className="w-4 h-4" />, label: "No Preservatives Added" },
              { icon: <CheckCircle2 className="w-4 h-4" />, label: "100% Natural Nutrition" },
            ].map((badge, i) => (
              <div key={i} className="flex items-center gap-2 bg-white/80 backdrop-blur px-4 py-2 rounded-full border border-orange-200 text-sm font-medium text-foreground shadow-sm">
                <span className="text-orange-500">{badge.icon}</span>
                {badge.label}
              </div>
            ))}
          </div>

          {/* Horizontal Scroll Slider */}
          <div
            ref={sliderRef}
            className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-hide"
            style={{ scrollbarWidth: "none" }}
          >
            {dehyProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="flex-none w-64 sm:w-72 snap-start bg-white rounded-3xl shadow-md border border-orange-100 overflow-hidden"
              >
                <Link href={`/product/${product.id}`} className="block relative aspect-square overflow-hidden bg-gradient-to-br from-orange-50 to-yellow-50">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                    NEW
                  </div>
                </Link>
                <div className="p-5 space-y-3">
                  <Link href={`/product/${product.id}`}>
                    <h3 className="font-bold text-foreground text-base leading-tight hover:text-orange-500 transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{product.description}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xl font-black text-orange-500">₹{product.basePrice}</span>
                    <span className="text-xs text-muted-foreground">100g onwards</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs border-orange-200 hover:bg-orange-50 hover:text-orange-600"
                      onClick={() => {
                        addItem({
                          productId: product.id,
                          name: product.name,
                          price: product.basePrice,
                          image: product.image,
                          quantity: 1,
                          size: product.sizes?.[0]?.label,
                        });
                        toast({ title: "Added!", description: `${product.name} added to cart.` });
                      }}
                    >
                      Add to Cart
                    </Button>
                    <Button
                      size="sm"
                      className="text-xs bg-orange-500 hover:bg-orange-600 text-white"
                      onClick={() => {
                        addItem({
                          productId: product.id,
                          name: product.name,
                          price: product.basePrice,
                          image: product.image,
                          quantity: 1,
                          size: product.sizes?.[0]?.label,
                        });
                        setLocation("/checkout");
                      }}
                    >
                      Buy Now
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" size="lg" asChild className="border-orange-300 text-orange-600 hover:bg-orange-50">
              <Link href="/products?category=Dehydrated+Fruit+Snacks">View All Dehydrated Fruits &rarr;</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Section 6: Target Audience */}
      <section className="py-20 bg-card border-y">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">Made for Every Lifestyle</h2>
            <p className="text-muted-foreground">Whoever you are, Livogreen fits perfectly into your daily routine.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-8 rounded-2xl hover:bg-muted/50 transition-colors">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Dumbbell className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">Gym Goers</h3>
              <p className="text-muted-foreground">Boost energy, enhance stamina, and get clean, plant-based nutrition for your workouts.</p>
            </div>
            <div className="text-center p-8 rounded-2xl hover:bg-muted/50 transition-colors">
              <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Baby className="w-8 h-8 text-secondary" />
              </div>
              <h3 className="text-xl font-bold mb-3">Kids & Parents</h3>
              <p className="text-muted-foreground">Sneak superfoods into their diet with our tasty chocolate powders and crunchy snacks.</p>
            </div>
            <div className="text-center p-8 rounded-2xl hover:bg-muted/50 transition-colors">
              <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Briefcase className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-3">Office Workers</h3>
              <p className="text-muted-foreground">Quick, healthy snacks to beat the 4 PM slump, and Ashwagandha to manage work stress.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Featured Products */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">Livogreen Favorites</h2>
              <p className="text-muted-foreground">Our most loved superfoods</p>
            </div>
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
              <Link href="/products">View All &rarr;</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/products">View All Products</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Section 7: Why Livogreen */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-4">
              <Leaf className="w-10 h-10 mx-auto opacity-80" />
              <h4 className="font-bold text-lg">Natural Ingredients</h4>
            </div>
            <div className="space-y-4">
              <ShieldCheck className="w-10 h-10 mx-auto opacity-80" />
              <h4 className="font-bold text-lg">No Preservatives</h4>
            </div>
            <div className="space-y-4">
              <CheckCircle2 className="w-10 h-10 mx-auto opacity-80" />
              <h4 className="font-bold text-lg">Lab Tested</h4>
            </div>
            <div className="space-y-4">
              <HeartHandshake className="w-10 h-10 mx-auto opacity-80" />
              <h4 className="font-bold text-lg">100% Indian</h4>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Reviews */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">Loved by Indian Families</h2>
            <p className="text-muted-foreground">Don't just take our word for it.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Priya S.", review: "My kids absolutely love the Chocolate Moringa. They think it's just a tasty milkshake, but I know they are getting their daily greens!", rating: 5 },
              { name: "Rahul M.", review: "The Ashwagandha powder has noticeably improved my sleep and gym recovery. Top quality product, mixes well.", rating: 5 },
              { name: "Anita V.", review: "Moringa Kurkure is my new favorite snack. It's so crispy and spicy, exactly what I crave, but without the guilt.", rating: 4 }
            ].map((r, i) => (
              <div key={i} className="bg-card p-8 rounded-2xl shadow-sm border border-border">
                <div className="flex text-yellow-500 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <StarIcon key={j} className={j < r.rating ? "fill-current" : "text-muted opacity-30"} />
                  ))}
                </div>
                <p className="text-foreground/80 italic mb-6">"{r.review}"</p>
                <p className="font-bold text-foreground">- {r.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg className={`w-5 h-5 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  );
}

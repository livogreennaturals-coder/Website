/**
 * data/products.ts — Complete Product Catalog
 *
 * This is the single source of truth for ALL Livogreen products.
 * Every product's name, price, images, sizes, description, benefits,
 * category, and reviews are defined here.
 *
 * To add a new product: copy an existing product object, give it a
 * unique `id`, fill in the details, and add it to the `products` array.
 *
 * Product Categories available:
 *   - "Moringa Powders"       → Moringa-based health powders
 *   - "Healthy Snacks"        → Chips, kurkure, makhana
 *   - "Other Supplements"     → Ashwagandha, herbal supplements
 *   - "Seeds"                 → Mixed seeds, roasted seeds
 *   - "Healthy Treats"        → Chocolates and sweet treats
 *   - "Dehydrated Fruit Snacks" → Zero-sugar dried fruit snacks
 *
 * Each product has `sizes` (100g/250g/500g with individual prices)
 * so customers can choose the pack size on the product detail page.
 */
import heroMoringa from "@assets/hero-moringa.png";
import heroSeeds from "@assets/hero-seeds.png";
import heroChips from "@assets/hero-chips.png";
import heroKurkure from "@assets/hero-kurkure.png";
import heroLifestyle from "@assets/hero-lifestyle.png";

import productMoringa from "@assets/product-moringa.png";
import productAshwagandha from "@assets/product-ashwagandha.png";
import productKurkure from "@assets/product-kurkure.png";
import productChocolate from "@assets/product-chocolate.png";
import productMakhana from "@assets/product-makhana.png";
import productChocoBar from "@assets/product-choco-bar.png";
import productSeeds from "@assets/product-seeds.png";
import dehyDragonFruit from "@assets/dehy-dragon-fruit.png";
import dehyMango from "@assets/dehy-mango.png";
import dehyKiwi from "@assets/dehy-kiwi.png";
import dehyPineapple from "@assets/dehy-pineapple.png";
import dehyAppleCinnamon from "@assets/dehy-apple-cinnamon.png";
import productNeemPowder from "@assets/product-neem-powder.png";
import productAmlaPowder from "@assets/product-amla-powder.png";
import productMahuaPowder from "@assets/product-mahua-powder.png";

export interface Review {
  id: number;
  name: string;
  rating: number;
  date: string;
  text: string;
}

export interface Product {
  id: number;
  name: string;
  category: "Moringa Powders" | "Healthy Snacks" | "Other Supplements" | "Seeds" | "Healthy Treats" | "Dehydrated Fruit Snacks";
  basePrice: number;
  rating: number;
  image: string;
  description: string;
  benefits: string[];
  sizes?: { label: string; price: number }[];
  flavors?: string[];
  reviews: Review[];
  featured?: boolean;
}


export const products: Product[] = [
  // Moringa Powders
  {
    id: 1,
    name: "Chocolate Moringa Powder",
    category: "Moringa Powders",
    basePrice: 299,
    rating: 4.8,
    image: productChocolate,
    description: "Our signature Moringa powder infused with rich, dark cocoa. The perfect way to make healthy milkshakes for kids.",
    benefits: ["Rich in Iron", "Antioxidant powerhouse", "Kid-friendly taste"],
    sizes: [{ label: "100g", price: 299 }, { label: "250g", price: 599 }, { label: "500g", price: 999 }],
    reviews: [],
    featured: true
  },
  {
    id: 2,
    name: "Mint Moringa Powder",
    category: "Moringa Powders",
    basePrice: 299,
    rating: 4.6,
    image: productMoringa,
    description: "Refreshing mint flavor meets the superfood power of Moringa. Great for morning teas or summer drinks.",
    benefits: ["Aids digestion", "Refreshing", "Energy boost"],
    sizes: [{ label: "100g", price: 299 }, { label: "250g", price: 599 }, { label: "500g", price: 999 }],
    reviews: []
  },
  {
    id: 3,
    name: "Mango Moringa Powder",
    category: "Moringa Powders",
    basePrice: 299,
    rating: 4.7,
    image: productMoringa,
    description: "Tropical mango sweetness mixed with nutritious Moringa. A summer delight all year round.",
    benefits: ["Vitamin C rich", "Immunity booster", "Delicious flavor"],
    sizes: [{ label: "100g", price: 299 }, { label: "250g", price: 599 }, { label: "500g", price: 999 }],
    reviews: []
  },
  {
    id: 4,
    name: "Orange Moringa Powder",
    category: "Moringa Powders",
    basePrice: 299,
    rating: 4.5,
    image: productMoringa,
    description: "Tangy citrus notes complementing the earthy Moringa. Start your day with a zest.",
    benefits: ["High Vitamin C", "Revitalizing", "Skin health"],
    sizes: [{ label: "100g", price: 299 }, { label: "250g", price: 599 }, { label: "500g", price: 999 }],
    reviews: []
  },
  {
    id: 5,
    name: "Natural Moringa Powder",
    category: "Moringa Powders",
    basePrice: 249,
    rating: 4.9,
    image: productMoringa,
    description: "Pure, shade-dried, unflavored Moringa powder. The raw superfood power from the finest Indian farms.",
    benefits: ["7x Vitamin C of Oranges", "High Calcium", "Pure & Natural"],
    sizes: [{ label: "100g", price: 249 }, { label: "250g", price: 499 }, { label: "500g", price: 899 }],
    reviews: [],
    featured: true
  },

  // Snacks
  {
    id: 6,
    name: "Moringa Kurkure",
    category: "Healthy Snacks",
    basePrice: 79,
    rating: 4.7,
    image: productKurkure,
    description: "Crunchy, irresistible snacks packed with the goodness of Moringa. The ultimate guilt-free binge.",
    benefits: ["Baked not fried", "No preservatives", "Rich in fiber"],
    sizes: [{ label: "100g", price: 79 }, { label: "250g", price: 149 }, { label: "500g", price: 249 }],
    flavors: ["Masala", "Normal", "Spicy"],
    reviews: [],
    featured: true
  },
  {
    id: 7,
    name: "Moringa Chips",
    category: "Healthy Snacks",
    basePrice: 79,
    rating: 4.6,
    image: heroChips, // reusing hero image
    description: "Thin, crispy chips made with real Moringa leaves. Perfect for your evening tea time.",
    benefits: ["Low calories", "Healthy fats", "Satisfying crunch"],
    sizes: [{ label: "100g", price: 79 }, { label: "250g", price: 149 }, { label: "500g", price: 249 }],
    flavors: ["Masala", "Normal", "Spicy"],
    reviews: []
  },
  {
    id: 8,
    name: "Moringa Makhana",
    category: "Healthy Snacks",
    basePrice: 99,
    rating: 4.8,
    image: productMakhana,
    description: "Premium roasted fox nuts (makhana) lightly coated with Moringa powder and spices. A guilt-free, protein-rich super-snack loved by all ages.",
    benefits: ["High protein", "Weight management", "Rich in antioxidants"],
    sizes: [{ label: "100g", price: 99 }, { label: "250g", price: 189 }, { label: "500g", price: 299 }],
    flavors: ["Masala", "Normal", "Spicy"],
    reviews: [],
    featured: true
  },

  // Other Supplements
  {
    id: 9,
    name: "Ashwagandha Powder",
    category: "Other Supplements",
    basePrice: 349,
    rating: 4.9,
    image: productAshwagandha,
    description: "Premium Ashwagandha root powder. An ancient Ayurvedic adaptogen for modern stress.",
    benefits: ["Reduces stress", "Boosts stamina", "Improves sleep quality"],
    sizes: [{ label: "100g", price: 349 }, { label: "250g", price: 699 }, { label: "500g", price: 1199 }],
    reviews: [],
    featured: true
  },

  // Seeds
  {
    id: 10,
    name: "Pumpkin Seeds",
    category: "Seeds",
    basePrice: 199,
    rating: 4.7,
    image: productSeeds,
    description: "Premium grade, perfectly roasted pumpkin seeds. A powerhouse of zinc and magnesium.",
    benefits: ["Heart healthy", "Rich in Zinc", "Good for sleep"],
    sizes: [{ label: "100g", price: 199 }, { label: "250g", price: 399 }, { label: "500g", price: 699 }],
    reviews: []
  },
  {
    id: 11,
    name: "Chia Seeds",
    category: "Seeds",
    basePrice: 179,
    rating: 4.8,
    image: productSeeds,
    description: "Raw, unroasted chia seeds. The perfect addition to your smoothies and puddings.",
    benefits: ["Omega-3 rich", "High fiber", "Hydrating"],
    sizes: [{ label: "100g", price: 179 }, { label: "250g", price: 349 }, { label: "500g", price: 599 }],
    reviews: []
  },
  {
    id: 12,
    name: "Flax Seeds",
    category: "Seeds",
    basePrice: 149,
    rating: 4.6,
    image: productSeeds,
    description: "Nutrient-dense flax seeds. Great for heart health and digestion.",
    benefits: ["Improves digestion", "Heart healthy", "Skin glow"],
    sizes: [{ label: "100g", price: 149 }, { label: "250g", price: 299 }, { label: "500g", price: 499 }],
    reviews: []
  },
  {
    id: 13,
    name: "Sunflower Seeds",
    category: "Seeds",
    basePrice: 149,
    rating: 4.5,
    image: productSeeds,
    description: "Crunchy, delicious sunflower seeds loaded with Vitamin E.",
    benefits: ["Vitamin E rich", "Immune support", "Healthy skin"],
    sizes: [{ label: "100g", price: 149 }, { label: "250g", price: 299 }, { label: "500g", price: 499 }],
    reviews: []
  },
  {
    id: 14,
    name: "Sesame Seeds",
    category: "Seeds",
    basePrice: 129,
    rating: 4.4,
    image: productSeeds,
    description: "White sesame seeds, perfect for cooking, baking, or sprinkling on salads.",
    benefits: ["High Calcium", "Bone health", "Warming food"],
    sizes: [{ label: "100g", price: 129 }, { label: "250g", price: 249 }, { label: "500g", price: 399 }],
    reviews: []
  },

  // Healthy Treats
  {
    id: 15,
    name: "Moringa Chocolate Bar",
    category: "Healthy Treats",
    basePrice: 199,
    rating: 4.9,
    image: productChocoBar,
    description: "A real, solid dark chocolate bar crafted with premium cocoa and enriched with Moringa powder. Every bite gives you the rich taste of fine chocolate with the hidden power of a superfood. A smarter, healthier indulgence.",
    benefits: ["Real dark chocolate bar", "Moringa-enriched treat", "Antioxidant rich", "Mood booster", "Guilt-free dessert"],
    sizes: [{ label: "100g", price: 199 }, { label: "250g", price: 399 }, { label: "500g", price: 699 }],
    reviews: [],
    featured: true
  },

  // Dehydrated Fruit Snacks
  {
    id: 16,
    name: "Dehydrated Dragon Fruit Slices",
    category: "Dehydrated Fruit Snacks",
    basePrice: 249,
    rating: 4.9,
    image: dehyDragonFruit,
    description: "Exotic, bright pink-purple dragon fruit slices, slow-dried to lock in every bit of their stunning color and natural nutrition. A premium, zero-sugar treat unlike anything you have tasted before.",
    benefits: ["Zero added sugar", "No preservatives", "Rich in antioxidants", "Slow-dried to lock in nutrients", "100% natural"],
    sizes: [{ label: "100g", price: 249 }, { label: "250g", price: 549 }, { label: "500g", price: 999 }],
    reviews: [],
    featured: true
  },
  {
    id: 17,
    name: "Dehydrated Mango Slices",
    category: "Dehydrated Fruit Snacks",
    basePrice: 199,
    rating: 4.8,
    image: dehyMango,
    description: "Golden yellow, naturally chewy mango slices — the original Indian candy, reimagined with zero sugar. Slow-dehydrated to concentrate the sweetness and preserve all the vitamins of fresh Alphonso mangoes.",
    benefits: ["Natural candy sweetness", "Zero added sugar", "Rich in Vitamin A", "Slow-dried to lock in nutrients", "No preservatives"],
    sizes: [{ label: "100g", price: 199 }, { label: "250g", price: 449 }, { label: "500g", price: 849 }],
    reviews: [],
    featured: true
  },
  {
    id: 18,
    name: "Dehydrated Kiwi Slices",
    category: "Dehydrated Fruit Snacks",
    basePrice: 229,
    rating: 4.7,
    image: dehyKiwi,
    description: "Vibrant green kiwi rounds with a beautiful star-like cross-section — as stunning to look at as they are to eat. Packed with Vitamin C and perfect for kids and health enthusiasts alike.",
    benefits: ["High Vitamin C", "Zero added sugar", "Kid-friendly", "Slow-dried to lock in nutrients", "No preservatives"],
    sizes: [{ label: "100g", price: 229 }, { label: "250g", price: 499 }, { label: "500g", price: 949 }],
    reviews: []
  },
  {
    id: 19,
    name: "Dehydrated Pineapple Rings",
    category: "Dehydrated Fruit Snacks",
    basePrice: 189,
    rating: 4.7,
    image: dehyPineapple,
    description: "Bright yellow pineapple rings with a rugged texture and an irresistible sweet & tangy punch. Slow-dried to perfection, these tropical bites are a natural mood booster — no sugar needed.",
    benefits: ["Sweet & tangy flavor", "Zero added sugar", "Aids digestion", "Slow-dried to lock in nutrients", "No preservatives"],
    sizes: [{ label: "100g", price: 189 }, { label: "250g", price: 429 }, { label: "500g", price: 799 }],
    reviews: []
  },
  {
    id: 20,
    name: "Dehydrated Apple Cinnamon Chips",
    category: "Dehydrated Fruit Snacks",
    basePrice: 179,
    rating: 4.8,
    image: dehyAppleCinnamon,
    description: "Thinly sliced apple chips with red skin edges, dusted with a warm hint of cinnamon. The ultimate gym and fitness snack — light, crispy, naturally sweet, and loaded with fiber and antioxidants.",
    benefits: ["Gym & fitness friendly", "High in fiber", "Zero added sugar", "Slow-dried to lock in nutrients", "No preservatives"],
    sizes: [{ label: "100g", price: 179 }, { label: "250g", price: 399 }, { label: "500g", price: 749 }],
    reviews: []
  },
  {
    id: 21,
    name: "Premium Neem Powder",
    category: "Other Supplements",
    basePrice: 499,
    rating: 4.6,
    image: productNeemPowder,
    description: "Sourced from the freshest neem leaves and cold-processed to preserve all bioactive compounds, this pure neem powder is a time-tested detoxifier, skin purifier, and blood cleanser. Used in Ayurveda for centuries.",
    benefits: ["Natural detoxifier", "Skin purifier & anti-acne", "Blood cleanser", "Sustainably sourced", "No additives or fillers"],
    sizes: [{ label: "100g", price: 249 }, { label: "250g", price: 499 }, { label: "500g", price: 899 }],
    reviews: []
  },
  {
    id: 22,
    name: "Organic Amla Powder",
    category: "Other Supplements",
    basePrice: 399,
    rating: 4.8,
    image: productAmlaPowder,
    description: "Made from sun-ripened Indian gooseberries (Amla), this finely milled powder is one of nature's richest sources of Vitamin C. A daily immunity booster, hair nourisher, and digestion aid used in traditional Indian households for generations.",
    benefits: ["Highest natural Vitamin C", "Immunity booster", "Promotes hair growth", "Aids digestion", "Anti-aging antioxidants"],
    sizes: [{ label: "100g", price: 199 }, { label: "250g", price: 399 }, { label: "500g", price: 749 }],
    reviews: []
  },
  {
    id: 23,
    name: "Natural Mahua Flower Powder",
    category: "Other Supplements",
    basePrice: 549,
    rating: 4.5,
    image: productMahuaPowder,
    description: "Sustainably hand-collected from wild Mahua trees in tribal forest regions, this rare flower powder is a traditional energy source, natural sweetener, and adaptogen. Rich in sugars, proteins, and minerals — a taste of India's ancient forest wisdom.",
    benefits: ["Natural energy source", "Traditional sweet flavor", "Rich in minerals", "Sustainably forest-collected", "Rare tribal superfood"],
    sizes: [{ label: "100g", price: 279 }, { label: "250g", price: 549 }, { label: "500g", price: 999 }],
    reviews: []
  }
];

export const getProductById = (id: number) => products.find(p => p.id === id);

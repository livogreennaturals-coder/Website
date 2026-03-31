import heroMoringa from "@assets/hero-moringa.png";
import heroSeeds from "@assets/hero-seeds.png";
import heroChips from "@assets/hero-chips.png";
import heroKurkure from "@assets/hero-kurkure.png";
import heroLifestyle from "@assets/hero-lifestyle.png";

import productMoringa from "@assets/product-moringa.png";
import productAshwagandha from "@assets/product-ashwagandha.png";
import productKurkure from "@assets/product-kurkure.png";
import productChocolate from "@assets/product-chocolate.png";
import productSeeds from "@assets/product-seeds.png";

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
  category: "Moringa Powders" | "Healthy Snacks" | "Other Supplements" | "Seeds" | "Chocolates";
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

const defaultReviews = [
  { id: 1, name: "Priya S.", rating: 5, date: "2024-02-15", text: "Absolutely love the taste! My kids don't even realize they're eating something healthy." },
  { id: 2, name: "Rahul M.", rating: 4, date: "2024-01-20", text: "Great quality product. I mix it with my morning smoothie." },
  { id: 3, name: "Anita V.", rating: 5, date: "2024-03-01", text: "Will definitely buy again. Fresh and vibrant color." }
];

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
    reviews: defaultReviews,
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
    reviews: defaultReviews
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
    reviews: defaultReviews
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
    reviews: defaultReviews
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
    reviews: defaultReviews,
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
    reviews: defaultReviews,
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
    reviews: defaultReviews
  },
  {
    id: 8,
    name: "Moringa Makhana",
    category: "Healthy Snacks",
    basePrice: 99,
    rating: 4.8,
    image: productKurkure, // placeholder
    description: "Roasted foxnuts coated with our special Moringa spice blend. The ultimate super-snack.",
    benefits: ["High protein", "Weight management", "Rich in antioxidants"],
    sizes: [{ label: "100g", price: 99 }, { label: "250g", price: 189 }, { label: "500g", price: 299 }],
    flavors: ["Masala", "Normal", "Spicy"],
    reviews: defaultReviews,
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
    reviews: defaultReviews,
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
    reviews: defaultReviews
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
    reviews: defaultReviews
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
    reviews: defaultReviews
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
    reviews: defaultReviews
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
    reviews: defaultReviews
  },

  // Chocolates
  {
    id: 15,
    name: "Moringa Powder Chocolates",
    category: "Chocolates",
    basePrice: 199,
    rating: 4.9,
    image: productChocolate,
    description: "Decadent dark chocolate infused with the goodness of Moringa. The smartest way to eat chocolate.",
    benefits: ["Antioxidant rich", "Mood booster", "Guilt-free dessert"],
    sizes: [{ label: "100g", price: 199 }, { label: "250g", price: 399 }, { label: "500g", price: 699 }],
    reviews: defaultReviews,
    featured: true
  }
];

export const getProductById = (id: number) => products.find(p => p.id === id);

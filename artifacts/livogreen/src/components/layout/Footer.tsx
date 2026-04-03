/**
 * components/layout/Footer.tsx — Site Footer
 *
 * The footer shown at the bottom of every page.
 * Divided into 4 columns:
 *   1. Brand column  → Livogreen logo and tagline
 *   2. Quick Links   → Home, All Products, Contact Us
 *   3. Categories    → Links to filtered product pages
 *   4. Contact Info  → Email, phone number, and address
 *
 * To update contact details (email, phone, address), edit this file.
 */
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-card border-t py-12 mt-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="text-2xl font-bold text-primary flex items-center gap-2">
              🌿 Livogreen
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Bringing the magic of Moringa and ancient Indian superfoods to your daily life in delicious, irresistible ways. Jeeo Healthy, Jeeo Happy.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/products" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Categories</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products?category=Moringa+Powders" className="hover:text-primary transition-colors">Moringa Powders</Link></li>
              <li><Link href="/products?category=Healthy+Snacks" className="hover:text-primary transition-colors">Healthy Snacks</Link></li>
              <li><Link href="/products?category=Seeds" className="hover:text-primary transition-colors">Super Seeds</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Contact Us</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Email: livogreen@gmail.com</li>
              <li>Phone: +91 9952879388</li>
              <li>Address: Vikas Kunj, Loni, Ghaziabad, 201102</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Livogreen. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

/**
 * components/home/HeroSlider.tsx — Homepage Hero Image Slider
 *
 * The large full-width image carousel at the very top of the homepage.
 * Automatically advances every 4 seconds, and the user can also click
 * the left/right arrows or the dot indicators to navigate manually.
 *
 * Each slide has:
 *   - A full-width background image (imported from attached_assets/)
 *   - A bold headline and subheadline with fade-in animation
 *   - A "Buy Now" button that links to a relevant product category
 *
 * To add or edit slides, update the `slides` array in this file.
 * Slide images are stored in the attached_assets/ folder at the project root.
 *
 * Uses the `embla-carousel-react` library for smooth touch/swipe support.
 */
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

import heroMoringa from '@assets/hero-moringa.png';
import heroSeeds from '@assets/hero-seeds.png';
import heroChips from '@assets/hero-chips.png';
import heroKurkure from '@assets/hero-kurkure.png';
import heroLifestyle from '@assets/hero-lifestyle.png';

const slides = [
  {
    id: 1,
    image: heroMoringa,
    headline: "Moringa ka Jadoo, Ab Tasty Flavors Mein",
    subheadline: "Discover the power of nature's multivitamin in rich, delicious flavors your whole family will love.",
    path: "/products?category=Moringa+Powders"
  },
  {
    id: 2,
    image: heroSeeds,
    headline: "Seeds of Strength, Sprinkle Health Daily",
    subheadline: "Premium roasted seeds packed with essential nutrients for a crunchy, healthy lifestyle.",
    path: "/products?category=Seeds"
  },
  {
    id: 3,
    image: heroChips,
    headline: "Healthy Chips, Asli Taste",
    subheadline: "Crunchy, guilt-free snacking made with real Moringa leaves. Perfect for any time of day.",
    path: "/products?category=Healthy+Snacks"
  },
  {
    id: 4,
    image: heroKurkure,
    headline: "Taste ka Twist, Health ka Promise",
    subheadline: "Your favorite spicy, crunchy snack now packed with superfood benefits. Zero guilt!",
    path: "/products?category=Healthy+Snacks"
  },
  {
    id: 5,
    image: heroLifestyle,
    headline: "Jeeo Healthy, Jeeo Happy",
    subheadline: "Join the Livogreen family. Real ingredients, pure health, and unforgettable taste.",
    path: "/products"
  }
];

export function HeroSlider() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi, setSelectedIndex]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    
    const autoplayId = setInterval(() => {
      emblaApi.scrollNext();
    }, 4000);
    
    return () => {
      clearInterval(autoplayId);
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div className="relative overflow-hidden w-full bg-background group" ref={emblaRef}>
      <div className="flex h-[600px] sm:h-[700px]">
        {slides.map((slide, index) => (
          <div key={slide.id} className="flex-[0_0_100%] min-w-0 relative">
            <div className="absolute inset-0">
              <img 
                src={slide.image} 
                alt={slide.headline} 
                className="w-full h-full object-cover brightness-[0.6] sm:brightness-[0.7]" 
              />
              <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
            </div>
            
            <div className="container mx-auto px-4 h-full flex flex-col justify-center relative z-10">
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={selectedIndex === index ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="max-w-2xl text-left"
              >
                <h1 className="text-4xl sm:text-6xl font-extrabold text-white mb-6 leading-tight drop-shadow-sm">
                  {slide.headline}
                </h1>
                <p className="text-lg sm:text-xl text-white/90 mb-8 font-medium drop-shadow-sm">
                  {slide.subheadline}
                </p>
                <Button size="lg" className="text-lg px-8 py-6 rounded-full shadow-xl" asChild>
                  <Link href={slide.path}>
                    Buy Now
                  </Link>
                </Button>
              </motion.div>
            </div>
          </div>
        ))}
      </div>

      <button 
        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-background/50 hover:bg-background backdrop-blur-md flex items-center justify-center text-foreground transition-all opacity-0 group-hover:opacity-100"
        onClick={scrollPrev}
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      
      <button 
        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-background/50 hover:bg-background backdrop-blur-md flex items-center justify-center text-foreground transition-all opacity-0 group-hover:opacity-100"
        onClick={scrollNext}
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
        {slides.map((_, i) => (
          <button
            key={i}
            className={`w-3 h-3 rounded-full transition-all ${
              selectedIndex === i ? 'bg-primary scale-125' : 'bg-white/50 hover:bg-white/80'
            }`}
            onClick={() => emblaApi?.scrollTo(i)}
          />
        ))}
      </div>
    </div>
  );
}

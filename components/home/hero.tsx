"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { motion, AnimatePresence } from "framer-motion";
import { formatNaira } from "@/lib/products";

const brandTexts = [
  {
    id: 1,
    title: "Welcome to OMOOBA.",
    description:
      "Nigeria’s most trusted destination for premium smartphones, laptops, and accessories.",
    badge: "Premium Tech Store",
  },
  {
    id: 2,
    title: "100% Genuine. Warranty-Backed.",
    description:
      "Every device passes strict quality checks. Enjoy complete peace of mind with secure checkout and fast delivery.",
    badge: "Guaranteed Quality",
  },
  {
    id: 3,
    title: "Upgrade Your Lifestyle.",
    description:
      "From flagship phones to powerhouse laptops, discover the tools you need to do your best work.",
    badge: "Top Tier Brands",
  },
];

export function Hero({ products = [] }: { products?: any[] }) {
  const [currentText, setCurrentText] = React.useState(0);

  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true }),
  );

  // Silently fade through the left-side text every 5 seconds
  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentText((prev) => (prev + 1) % brandTexts.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative overflow-hidden bg-background text-foreground">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-7 px-4 py-8 sm:px-6 sm:py-10 lg:min-h-[600px] lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.85fr)] lg:gap-12 lg:px-8 lg:py-12 xl:px-10">
        {/* Left Column: Silently Fading Brand Identity */}
        <div className="relative flex min-w-0 flex-col justify-center text-center sm:text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentText}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="flex min-h-[220px] flex-col items-center sm:min-h-[240px] sm:items-start lg:min-h-[290px]"
            >
              <div className="flex max-w-full items-center gap-3">
                <div className="h-[2px] w-5 shrink-0 bg-orange-500 sm:w-6" />
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                  {brandTexts[currentText].badge}
                </span>
              </div>
              <h1 className="mt-5 max-w-3xl text-balance font-serif text-3xl font-semibold leading-tight tracking-tight sm:mt-6 sm:text-5xl lg:text-6xl">
                {brandTexts[currentText].title}
              </h1>
              <p className="mt-4 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground sm:mt-5 sm:text-base">
                {brandTexts[currentText].description}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:justify-start">
            <Button
              size="lg"
              asChild
              className="h-11 w-full bg-orange-500 text-white hover:bg-orange-600 min-[380px]:w-auto"
            >
              <Link href="/shop">
                Explore the store
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-7 grid grid-cols-3 gap-3 sm:mt-10 sm:gap-6">
            {[
              { value: "12k+", label: "Happy customers" },
              { value: "4.9/5", label: "Average rating" },
              { value: "24hr", label: "Delivery in Lagos" },
            ].map((stat) => (
              <div key={stat.label} className="min-w-0">
                <p className="font-serif text-xl font-semibold text-primary sm:text-2xl">
                  {stat.value}
                </p>
                <p className="text-[11px] leading-snug text-muted-foreground sm:text-xs">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex min-w-0 items-center justify-center">
          <div className="relative w-full max-w-[21rem] sm:max-w-md lg:max-w-lg">
            {/* Optional: Add a subtle glow behind the carousel */}
            <div className="absolute inset-6 rounded-full bg-primary/20 blur-[80px] sm:inset-0 sm:blur-[100px]" />

            <Carousel
              plugins={[plugin.current]}
              className="w-full z-10"
              onMouseEnter={plugin.current.stop}
              onMouseLeave={plugin.current.reset}
              opts={{
                loop: true,
                align: "center",
              }}
            >
              <CarouselContent>
                {products && products.length > 0
                  ? products.map((product) => (
                      <CarouselItem key={product.id}>
                        <Link
                          href={`/product/${product.slug}`}
                          className="block p-2 sm:p-4"
                        >
                          <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-tr from-muted/50 to-muted/20 shadow-xl transition-transform duration-700 hover:-translate-y-1 sm:rounded-[2rem] sm:shadow-2xl lg:rounded-[2.5rem]">
                            {/* Discount Badge */}
                            {product.originalPrice &&
                              product.originalPrice > product.price && (
                                <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
                                  <span className="rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg sm:px-3 sm:py-1.5 sm:text-sm">
                                    -
                                    {Math.round(
                                      ((product.originalPrice - product.price) /
                                        product.originalPrice) *
                                        100,
                                    )}
                                    %
                                  </span>
                                </div>
                              )}

                            {product.images && product.images.length > 0 ? (
                              <Image
                                src={product.images[0].imageUrl}
                                alt={product.name}
                                fill
                                className="object-contain p-6 drop-shadow-2xl transition-transform duration-700 group-hover:scale-105 sm:p-8 lg:group-hover:scale-110"
                              />
                            ) : product.image ? (
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                className="object-contain p-6 drop-shadow-2xl transition-transform duration-700 group-hover:scale-105 sm:p-8 lg:group-hover:scale-110"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center bg-muted">
                                No Image
                              </div>
                            )}

                            {/* Overlay Shop Now Button */}
                            <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center sm:bottom-8">
                              <span className="animate-hero-shop-cta rounded-full bg-orange-500 px-5 py-2 text-xs font-semibold text-white shadow-xl transition-transform hover:scale-105 active:scale-95 sm:px-6 sm:py-2.5 sm:text-sm">
                                Shop Now
                              </span>
                            </div>
                          </div>
                        </Link>
                      </CarouselItem>
                    ))
                  : // FALLBACK CAROUSEL ITEMS
                    [
                      {
                        id: "fb1",
                        name: "OMOOBA Gadget Collection",
                        image:
                          "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?q=80&w=800&auto=format&fit=crop",
                        link: "/shop",
                      },
                      {
                        id: "fb2",
                        name: "Latest Flagship Smartphones",
                        image:
                          "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
                        link: "/shop?category=smartphones",
                      },
                      {
                        id: "fb3",
                        name: "Premium Tech Accessories",
                        image:
                          "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=800&auto=format&fit=crop",
                        link: "/shop?category=accessories",
                      },
                    ].map((fb) => (
                      <CarouselItem key={fb.id}>
                        <Link href={fb.link} className="block p-2 sm:p-4">
                          <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-border/50 shadow-xl transition-transform duration-700 hover:-translate-y-1 sm:rounded-[2rem] sm:shadow-2xl lg:rounded-[2.5rem]">
                            <Image
                              src={fb.image}
                              alt={fb.name}
                              fill
                              className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            {/* Overlay Shop Now Button */}
                            <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center sm:bottom-8">
                              <span className="animate-hero-shop-cta rounded-full bg-orange-500 px-5 py-2 text-xs font-semibold text-white shadow-xl transition-transform hover:scale-105 active:scale-95 sm:px-6 sm:py-2.5 sm:text-sm">
                                Shop Now
                              </span>
                            </div>
                          </div>
                        </Link>
                      </CarouselItem>
                    ))}
              </CarouselContent>
            </Carousel>
          </div>
        </div>
      </div>
    </section>
  );
}

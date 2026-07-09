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
      <div className="mx-auto grid min-h-[500px] w-full items-center gap-12 px-6 pt-4 pb-8 lg:min-h-[600px] lg:grid-cols-2 lg:px-16 xl:px-24 lg:pt-4 lg:pb-12">
        {/* Left Column: Silently Fading Brand Identity */}
        <div className="flex h-full flex-col justify-center relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentText}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="flex flex-col items-start"
            >
              <div className="flex items-center gap-3">
                <div className="h-[2px] w-6 bg-orange-500" />
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                  {brandTexts[currentText].badge}
                </span>
              </div>
              <h1 className="mt-6 text-balance font-serif text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                {brandTexts[currentText].title}
              </h1>
              <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-muted-foreground">
                {brandTexts[currentText].description}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              asChild
              className="bg-orange-500 text-white hover:bg-orange-600"
            >
              <Link href="/shop">
                Explore the store
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-6">
            {[
              { value: "12k+", label: "Happy customers" },
              { value: "4.9/5", label: "Average rating" },
              { value: "24hr", label: "Delivery in Lagos" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-serif text-2xl font-semibold text-primary">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative w-full h-full flex items-center justify-center pt-10 lg:pt-0">
          <div className="w-full max-w-md relative">
            {/* Optional: Add a subtle glow behind the carousel */}
            <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full" />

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
                          className="block p-4"
                        >
                          <div className="relative aspect-square w-full rounded-[2.5rem] bg-gradient-to-tr from-muted/50 to-muted/20 shadow-2xl transition-transform hover:-translate-y-2 hover:shadow-3xl duration-700 overflow-hidden border border-border/50 group">
                            {/* Discount Badge */}
                            {product.originalPrice &&
                              product.originalPrice > product.price && (
                                <div className="absolute top-6 right-6 z-20">
                                  <span className="rounded-full bg-red-500 px-3 py-1.5 text-sm font-bold text-white shadow-lg">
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
                                className="object-contain p-8 drop-shadow-2xl transition-transform duration-700 group-hover:scale-110"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center bg-muted">
                                No Image
                              </div>
                            )}

                            {/* Overlay Shop Now Button */}
                            <div className="absolute inset-x-0 bottom-8 flex justify-center z-20">
                              <span className="rounded-full bg-orange-500 text-white px-6 py-2.5 font-semibold text-sm shadow-xl transition-transform hover:scale-105 active:scale-95">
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
                        <Link href={fb.link} className="block p-4">
                          <div className="relative aspect-square w-full rounded-[2.5rem] shadow-2xl transition-transform hover:-translate-y-2 hover:shadow-3xl duration-700 overflow-hidden border border-border/50 group">
                            <Image
                              src={fb.image}
                              alt={fb.name}
                              fill
                              className="object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            {/* Overlay Shop Now Button */}
                            <div className="absolute inset-x-0 bottom-8 flex justify-center z-20">
                              <span className="rounded-full bg-orange-500 text-white px-6 py-2.5 font-semibold text-sm shadow-xl transition-transform hover:scale-105 active:scale-95">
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

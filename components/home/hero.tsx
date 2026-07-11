"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const brandTexts = [
  {
    id: 1,
    title: "Tech worthy of your ambition.",
    description:
      "At OMOOBA, every upgrade gets the royal treatment, authentic smartphones, trusted warranty, and delivery you can count on.",
    badge: "The OMOOBA standard",
    primaryCta: "Find your next phone",
    primaryHref: "/shop?category=smartphones",
    background: "/hero-campaign-phones.png",
  },
  {
    id: 2,
    title: "Built for your next big move.",
    description:
      "From bold ideas to serious business, OMOOBA brings you genuine performance laptops chosen for people going places.",
    badge: "Power, picked for you",
    primaryCta: "Discover your laptop",
    primaryHref: "/shop?category=laptops",
    background: "/hero-campaign-laptops.png",
  },
  {
    id: 3,
    title: "Every detail. Elevated.",
    description:
      "Finish your setup the OMOOBA way, with premium accessories that add better sound, smarter convenience, and effortless style.",
    badge: "Complete the experience",
    primaryCta: "Elevate your setup",
    primaryHref: "/shop?category=accessories",
    background: "/hero-campaign-accessories.png",
  },
];

export function Hero({ products = [] }: { products?: any[] }) {
  const [currentText, setCurrentText] = React.useState(0);
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi>();
  const prefersReducedMotion = useReducedMotion();
  const slideCount = products.length || 3;

  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false }),
  );

  React.useEffect(() => {
    if (!carouselApi) return;

    const syncHeroContent = () => {
      const selectedSlide = carouselApi.selectedScrollSnap();
      setCurrentSlide(selectedSlide);
      setCurrentText(selectedSlide % brandTexts.length);
    };

    syncHeroContent();
    carouselApi.on("select", syncHeroContent);
    carouselApi.on("reInit", syncHeroContent);

    return () => {
      carouselApi.off("select", syncHeroContent);
      carouselApi.off("reInit", syncHeroContent);
    };
  }, [carouselApi]);

  return (
    <section className="relative isolate overflow-hidden bg-[#12071f] text-white">
      <AnimatePresence initial={false}>
        <motion.div
          key={brandTexts[currentText].background}
          className="absolute inset-0 -z-30"
          initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.025 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.9,
            ease: "easeOut",
          }}
        >
          <Image
            src={brandTexts[currentText].background}
            alt=""
            fill
            priority={currentText === 0}
            sizes="100vw"
            className="object-cover object-[68%_center]"
          />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(8,5,18,0.82)_0%,rgba(8,5,18,0.6)_42%,rgba(8,5,18,0.12)_68%,rgba(8,5,18,0.2)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.08),transparent_50%,rgba(0,0,0,0.28))]" />
      <div className="mx-auto grid w-full max-w-7xl items-center gap-7 px-4 py-8 sm:px-6 sm:py-10 lg:min-h-[600px] lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.85fr)] lg:gap-12 lg:px-8 lg:py-12 xl:px-10">
        {/* Left Column: Silently Fading Brand Identity */}
        <div className="relative flex min-w-0 flex-col justify-center text-center sm:text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentText}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8 }}
              transition={{
                duration: prefersReducedMotion ? 0.15 : 0.72,
                ease: "easeInOut",
              }}
              className="flex min-h-[220px] flex-col items-center sm:min-h-[240px] sm:items-start lg:min-h-[290px]"
            >
              <div className="flex max-w-full items-center gap-3">
                <div className="h-[2px] w-5 shrink-0 bg-orange-500 sm:w-6" />
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-orange-300">
                  {brandTexts[currentText].badge}
                </span>
              </div>
              <h1 className="mt-5 max-w-3xl text-balance font-serif text-3xl font-semibold leading-tight tracking-tight sm:mt-6 sm:text-5xl lg:text-6xl">
                {brandTexts[currentText].title}
              </h1>
              <p className="mt-4 max-w-md text-pretty text-sm leading-relaxed text-white/75 sm:mt-5 sm:text-base">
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
              <Link href={brandTexts[currentText].primaryHref}>
                {brandTexts[currentText].primaryCta}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="h-11 w-full border-white/30 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 hover:text-white min-[380px]:w-auto"
            >
              <Link href="/shop">View today’s deals</Link>
            </Button>
          </div>

          <div
            className="mt-5 flex items-center justify-center gap-2 sm:justify-start"
            aria-label={`Hero slide ${currentSlide + 1} of ${slideCount}`}
          >
            {Array.from({ length: slideCount }).map((_, index) => {
              const isActive = currentSlide === index;

              return (
                <button
                  key={index}
                  type="button"
                  className="relative h-1.5 w-8 overflow-hidden rounded-full bg-white/25 transition-colors hover:bg-white/40"
                  aria-label={`Show hero slide ${index + 1}`}
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => carouselApi?.scrollTo(index)}
                >
                  {isActive && (
                    <motion.span
                      key={`${index}-${currentSlide}`}
                      className="absolute inset-y-0 left-0 rounded-full bg-orange-500"
                      initial={{ width: prefersReducedMotion ? "100%" : "0%" }}
                      animate={{ width: "100%" }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 5,
                        ease: "linear",
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-7 grid grid-cols-3 gap-3 sm:mt-10 sm:gap-6">
            {[
              { value: "12k+", label: "Happy customers" },
              { value: "4.9/5", label: "Average rating" },
              { value: "24hr", label: "Delivery in Lagos" },
            ].map((stat) => (
              <div key={stat.label} className="min-w-0">
                <p className="font-serif text-xl font-semibold text-white sm:text-2xl">
                  {stat.value}
                </p>
                <p className="text-[11px] leading-snug text-white/65 sm:text-xs">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex min-w-0 items-center justify-center">
          <div className="relative w-full max-w-[21rem] sm:max-w-md lg:max-w-lg">
            {/* Optional: Add a subtle glow behind the carousel */}
            <div className="absolute inset-6 rounded-full bg-orange-400/25 blur-[80px] sm:inset-0 sm:blur-[100px]" />

            <Carousel
              plugins={[plugin.current]}
              className="w-full z-10"
              setApi={setCarouselApi}
              onMouseEnter={plugin.current.stop}
              onMouseLeave={plugin.current.reset}
              onFocusCapture={plugin.current.stop}
              onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  plugin.current.reset();
                }
              }}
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
                          <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-tr from-black/35 to-white/10 shadow-2xl backdrop-blur-md transition-transform duration-700 hover:-translate-y-1 sm:rounded-[2rem] lg:rounded-[2.5rem]">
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

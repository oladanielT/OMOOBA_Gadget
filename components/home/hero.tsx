'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import Autoplay from 'embla-carousel-autoplay'

const slides = [
  {
    id: 1,
    title: 'Premium gadgets, delivered like royalty.',
    description: 'Shop authentic flagship phones, laptops and accessories at OMOOBA. Fast delivery across Nigeria, secure Paystack checkout, and a warranty on every device.',
    image: '/products/iphone-pro.png',
    link: '/shop',
    linkText: 'Shop the collection',
    badge: '100% Genuine · Warranty-backed',
  },
  {
    id: 2,
    title: 'Student Deals & Bundle Offers',
    description: 'Get the best laptops and phones for campus life at unbeatable prices. Special discounts for OAU students with valid ID.',
    image: '/products/laptop-pro.png',
    link: '/student-deals',
    linkText: 'Explore student deals',
    badge: 'Campus Ready',
  },
  {
    id: 3,
    title: 'Expert Repair Services',
    description: 'Broken screen? Battery drain? Our certified technicians at OMOOBA Repair Centre will get your device back to 100% in no time.',
    image: '/products/tablet.png',
    link: '/repairs',
    linkText: 'Book a repair',
    badge: 'Certified Technicians',
  }
]

export function Hero() {
  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  )

  return (
    <section className="relative overflow-hidden bg-foreground text-background">
      <Carousel
        plugins={[plugin.current]}
        className="w-full"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
      >
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide.id}>
              <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 lg:grid-cols-2 lg:py-24">
                <div className="flex flex-col items-start">
                  <span className="inline-flex items-center gap-2 rounded-full border border-background/20 px-3 py-1 text-xs font-medium text-background/80">
                    <ShieldCheck className="size-3.5 text-primary" />
                    {slide.badge}
                  </span>
                  <h1 className="mt-6 text-balance font-serif text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                    {slide.title}
                  </h1>
                  <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-background/70">
                    {slide.description}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Button
                      size="lg"
                      asChild
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Link href={slide.link}>
                        {slide.linkText}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      asChild
                      className="border-background/30 bg-transparent text-background hover:bg-background/10 hover:text-background"
                    >
                      <Link href="/shop">
                        Explore all
                      </Link>
                    </Button>
                  </div>
                  {slide.id === 1 && (
                    <div className="mt-10 grid grid-cols-3 gap-6">
                      {[
                        { value: '12k+', label: 'Happy customers' },
                        { value: '4.9/5', label: 'Average rating' },
                        { value: '24hr', label: 'Delivery in Lagos' },
                      ].map((stat) => (
                        <div key={stat.label}>
                          <p className="font-serif text-2xl font-semibold text-primary">
                            {stat.value}
                          </p>
                          <p className="text-xs text-background/60">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain"
                  />
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4">
          <CarouselPrevious className="static translate-y-0 bg-background/10 text-background hover:bg-background/20 hover:text-background border-none" />
          <CarouselNext className="static translate-y-0 bg-background/10 text-background hover:bg-background/20 hover:text-background border-none" />
        </div>
      </Carousel>
    </section>
  )
}

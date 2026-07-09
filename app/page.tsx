import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Hero } from '@/components/home/hero'
import { CategoryShowcase } from '@/components/home/category-showcase'
import { FeaturedProducts } from '@/components/home/featured-products'
import { ServicesSection } from '@/components/home/services-section'
import { ValueProps } from '@/components/home/value-props'
import {
  FlashDeals,
  PremiumLaptops,
  UKUsedDevices,
  StudentDeals,
  Accessories,
} from '@/components/home/product-showcases'
import {
  PopularBrands,
  Testimonials,
  StoreGallery,
  VisitStore,
  FAQ,
  Newsletter,
} from '@/components/home/misc-sections'

import { getProducts } from '@/lib/api'

export default async function HomePage() {
  const products = await getProducts()
  // get 5 featured/discounted products (just take top 5 with highest original price or any logic, for now just slice)
  const heroProducts = products.filter(p => p.originalPrice).slice(0, 5)
  if (heroProducts.length === 0) heroProducts.push(...products.slice(0, 5))

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Flow defined in PRD */}
        <Hero products={heroProducts} /> {/* Promoted to Promotional Slider */}
        <CategoryShowcase />
        <FlashDeals />
        <FeaturedProducts />
        <PremiumLaptops />
        <UKUsedDevices />
        <StudentDeals />
        <Accessories />
        <ServicesSection /> {/* Repair Centre & Trade-In Programme */}
        <ValueProps /> {/* Why Choose OMOOBA */}
        <PopularBrands />
        <Testimonials />
        <StoreGallery />
        <VisitStore settings={{
          address: '123 Mayfair Road, Ile-Ife, Osun State',
          phone: '+234 800 000 0000',
          email: 'hello@omooba.com',
          workingHours: 'Mon - Sat: 9:00 AM - 6:00 PM',
          mapIframeUrl: 'https://www.google.com/maps?q=123+Mayfair+Road,+Ile-Ife,+Osun+State,+Nigeria&output=embed',
          visitUsBgImage: 'https://images.unsplash.com/photo-1550005973-e4d0d046f499?q=80&w=2000&auto=format&fit=crop'
        }} />
        <FAQ />
        <Newsletter />
      </main>
      <SiteFooter />
    </div>
  )
}

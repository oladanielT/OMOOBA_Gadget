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

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Flow defined in PRD */}
        <Hero /> {/* Promoted to Promotional Slider */}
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
        <VisitStore />
        <FAQ />
        <Newsletter />
      </main>
      <SiteFooter />
    </div>
  )
}

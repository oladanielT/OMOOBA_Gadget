import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import { getProducts } from '@/lib/api'
import { Button } from '@/components/ui/button'

export async function FeaturedProducts() {
  const products = await getProducts()
  const featured = products
    .filter((p) => p.badge === 'Featured' || p.rating >= 4.8)
    .slice(0, 8)

  return (
    <section className="border-y bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-primary">
              Trending now
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight">
              Best sellers
            </h2>
          </div>
          <Button
            variant="ghost"
            render={<Link href="/shop" />}
            data-icon="inline-end"
            className="hidden sm:inline-flex"
          >
            View all
            <ArrowRight />
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

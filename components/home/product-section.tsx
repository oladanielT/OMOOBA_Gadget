import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import { Product } from '@/lib/products'
import { Button } from '@/components/ui/button'

interface ProductSectionProps {
  title: string
  subtitle?: string
  products: Product[]
  viewAllLink: string
  viewAllText?: string
  backgroundColor?: 'default' | 'muted'
}

export function ProductSection({
  title,
  subtitle,
  products,
  viewAllLink,
  viewAllText = 'View all',
  backgroundColor = 'default',
}: ProductSectionProps) {
  if (!products || products.length === 0) return null

  return (
    <section className={`border-y ${backgroundColor === 'muted' ? 'bg-muted/30' : 'bg-background'}`}>
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            {subtitle && (
              <p className="text-sm font-medium uppercase tracking-wide text-primary">
                {subtitle}
              </p>
            )}
            <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight">
              {title}
            </h2>
          </div>
          <Button
            variant="ghost"
            render={<Link href={viewAllLink} />}
            data-icon="inline-end"
            className="hidden sm:inline-flex"
          >
            {viewAllText}
            <ArrowRight />
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

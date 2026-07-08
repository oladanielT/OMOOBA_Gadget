'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Plus, Star } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { formatNaira, type Product } from '@/lib/products'
import { Badge } from '@/components/ui/badge'

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()

  const discount =
    product.compareAt && product.compareAt > product.price
      ? Math.round((1 - product.price / product.compareAt) * 100)
      : null

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-all hover:border-primary/40 hover:shadow-lg">
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-muted/40"
      >
        <Image
          src={product.image || '/placeholder.svg'}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-contain p-5 transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.badge && <Badge>{product.badge}</Badge>}
          {discount && (
            <Badge variant="destructive">-{discount}%</Badge>
          )}
        </div>
        {!product.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60">
            <span className="rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background">
              Out of stock
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {product.brand}
          </span>
          <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
            <Star className="size-3 fill-primary text-primary" />
            {product.rating}
          </span>
        </div>

        <Link href={`/product/${product.slug}`} className="mt-1">
          <h3 className="text-pretty font-medium leading-snug transition-colors group-hover:text-primary">
            {product.name}
          </h3>
        </Link>

        {product.storage && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {product.storage} · {product.condition}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="font-semibold tabular-nums">
              {formatNaira(product.price)}
            </p>
            {product.compareAt && (
              <p className="text-xs text-muted-foreground line-through tabular-nums">
                {formatNaira(product.compareAt)}
              </p>
            )}
          </div>
          <button
            onClick={() => addItem(product.id, product.colors[0])}
            disabled={!product.inStock}
            className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 disabled:pointer-events-none disabled:opacity-40"
            aria-label={`Add ${product.name} to bag`}
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  BadgeCheck,
  Check,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { formatNaira, type Product } from '@/lib/products'
import { ProductCard } from '@/components/product-card'
import { ProductReviews } from '@/components/product/product-reviews'
import { subscribeBackInStock } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Bell } from 'lucide-react'

export function ProductDetail({
  product,
  related,
}: {
  product: Product
  related: Product[]
}) {
  const { addItem, setOpen } = useCart()
  const [color, setColor] = useState(product.colors[0])
  const [quantity, setQuantity] = useState(1)
  const [email, setEmail] = useState('')
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [subscribed, setSubscribed] = useState(false)
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('recentlyViewed')
      let viewed: Product[] = stored ? JSON.parse(stored) : []
      
      // Filter out the current product if it's already there
      viewed = viewed.filter((p) => p.id !== product.id)
      
      // Set the state to show the previously viewed products (excluding current)
      setRecentlyViewed(viewed.slice(0, 4))

      // Add current product to the start and save
      const updated = [product, ...viewed].slice(0, 10) // Keep up to 10
      localStorage.setItem('recentlyViewed', JSON.stringify(updated))
      
    } catch (e) {
      console.error('Could not save recently viewed products', e)
    }
  }, [product])

  const discount =
    product.compareAt && product.compareAt > product.price
      ? Math.round((1 - product.price / product.compareAt) * 100)
      : null
  const assurances = [
    { icon: ShieldCheck, label: product.specs.warranty || 'Warranty-backed' },
    { icon: Truck, label: 'Free next-day delivery' },
    { icon: RefreshCw, label: '7-day easy returns' },
  ]
  const specRows = [
    { label: 'Processor', value: product.specs.processor },
    { label: 'RAM', value: product.specs.ram },
    { label: 'Storage', value: product.specs.storage },
    { label: 'Display', value: product.specs.display },
    { label: 'Camera', value: product.specs.camera },
    { label: 'Battery', value: product.specs.battery },
    { label: 'Warranty', value: product.specs.warranty },
    { label: 'Condition grade', value: product.specs.conditionGrade },
    { label: 'Included accessories', value: product.specs.includedAccessories },
  ].filter((spec) => spec.value)

  function handleAdd() {
    addItem(product.id, color, quantity)
  }

  function handleBuyNow() {
    addItem(product.id, color, quantity)
    setOpen(true)
  }

  async function handleSubscribe() {
    if (!email) {
      alert('Please enter your email address to be notified.')
      return
    }
    setIsSubscribing(true)
    try {
      await subscribeBackInStock(product.id, email)
      setSubscribed(true)
    } catch (error: any) {
      alert(error.message || 'Failed to subscribe')
    } finally {
      setIsSubscribing(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <p className="text-sm text-muted-foreground">
        <Link href="/shop" className="hover:text-foreground">
          Shop
        </Link>{' '}
        /{' '}
        <Link
          href={`/shop?category=${product.category}`}
          className="hover:text-foreground"
        >
          {product.brand}
        </Link>{' '}
        / <span className="text-foreground">{product.name}</span>
      </p>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <div className="relative aspect-square overflow-hidden rounded-2xl border bg-muted/40">
            <Image
              src={product.image || '/placeholder.svg'}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-8"
            />
            <div className="absolute left-4 top-4 flex flex-col gap-2">
              {product.badge && <Badge>{product.badge}</Badge>}
              {discount && <Badge variant="destructive">-{discount}%</Badge>}
            </div>
          </div>
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              {product.brand}
            </span>
            <Badge variant="outline">{product.condition}</Badge>
          </div>

          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`size-4 ${
                    i < Math.round(product.rating)
                      ? 'fill-primary text-primary'
                      : 'text-muted-foreground/40'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {product.rating} ({product.reviews} reviews)
            </span>
          </div>

          <div className="mt-5 flex items-end gap-3">
            <span className="font-serif text-3xl font-semibold tabular-nums">
              {formatNaira(product.price)}
            </span>
            {product.compareAt && (
              <span className="pb-1 text-lg text-muted-foreground line-through tabular-nums">
                {formatNaira(product.compareAt)}
              </span>
            )}
          </div>

          <p className="mt-5 leading-relaxed text-muted-foreground text-pretty">
            {product.description}
          </p>

          {/* Color selection */}
          <div className="mt-7">
            <p className="text-sm font-medium">
              Colour: <span className="text-muted-foreground">{color}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                    color === c
                      ? 'border-primary bg-primary/10 font-medium text-primary'
                      : 'hover:border-foreground/30'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {product.storage && (
            <div className="mt-5">
              <p className="text-sm font-medium">Storage</p>
              <div className="mt-3">
                <span className="inline-flex rounded-lg border border-primary bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
                  {product.storage}
                </span>
              </div>
            </div>
          )}

          {/* Quantity + actions */}
          <div className="mt-7 flex items-center gap-3">
            <div className="flex items-center rounded-lg border">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex size-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Decrease quantity"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="flex size-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Increase quantity"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <span
              className={`text-sm ${
                product.inStock ? 'text-primary' : 'text-destructive'
              }`}
            >
              {product.inStock ? 'In stock' : 'Out of stock'}
            </span>
          </div>

          {product.inStock ? (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                className="flex-1"
                onClick={handleAdd}
              >
                Add to bag
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="flex-1"
                onClick={handleBuyNow}
              >
                Buy now
              </Button>
            </div>
          ) : (
            <div className="mt-4 space-y-3 rounded-xl border bg-card p-4">
              <p className="text-sm font-medium">Get notified when this item is back in stock.</p>
              {subscribed ? (
                <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-600 dark:bg-green-500/10 dark:text-green-400">
                  <Check className="size-4" />
                  We'll email you when it's available!
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input 
                    type="email" 
                    placeholder="Enter your email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleSubscribe} disabled={isSubscribing}>
                    <Bell className="mr-2 size-4" />
                    Notify Me
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Assurances */}
          <div className="mt-7 grid grid-cols-1 gap-3 rounded-xl border bg-card p-4 sm:grid-cols-3">
            {assurances.map((a) => (
              <div key={a.label} className="flex items-center gap-2">
                <a.icon className="size-4 shrink-0 text-primary" />
                <span className="text-xs text-muted-foreground">{a.label}</span>
              </div>
            ))}
          </div>

          <Separator className="my-8" />

          {/* Product specs */}
          {specRows.length > 0 && (
            <div>
              <h2 className="flex items-center gap-2 font-serif text-lg font-semibold">
                <BadgeCheck className="size-5 text-primary" />
                Product specifications
              </h2>
              <dl className="mt-4 grid overflow-hidden rounded-xl border bg-card sm:grid-cols-2">
                {specRows.map((spec) => (
                  <div key={spec.label} className="border-b p-4 last:border-b-0 sm:odd:border-r sm:[&:nth-last-child(-n+2)]:border-b-0">
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {product.highlights.length > 0 && (
            <>
              <Separator className="my-8" />
              <div>
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold">
              <BadgeCheck className="size-5 text-primary" />
              Key features
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="text-muted-foreground">{h}</span>
                </li>
              ))}
            </ul>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Reviews */}
      <ProductReviews productId={product.id} />

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="font-serif text-2xl font-semibold tracking-tight">
            You may also like
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <div className="mt-16 border-t pt-16">
          <h2 className="font-serif text-2xl font-semibold tracking-tight">
            Recently Viewed
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

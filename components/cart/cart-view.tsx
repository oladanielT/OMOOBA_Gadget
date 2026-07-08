'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Lock, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { formatNaira } from '@/lib/products'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

const FREE_SHIPPING_THRESHOLD = 500000

export function CartView() {
  const { detailed, subtotal, updateQuantity, removeItem, count } = useCart()

  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 5000
  const total = subtotal + shipping
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)

  if (detailed.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-4 px-4 py-24 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="size-7 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-2xl font-semibold">Your bag is empty</h1>
        <p className="text-muted-foreground text-pretty">
          Looks like you haven&apos;t added anything yet. Explore our premium
          collection to get started.
        </p>
        <Button size="lg" render={<Link href="/shop" />}>
          Browse products
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">
        Shopping Bag
      </h1>
      <p className="mt-1 text-muted-foreground">
        {count} {count === 1 ? 'item' : 'items'}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Items */}
        <div className="divide-y rounded-xl border bg-card">
          {detailed.map(({ item, product }) => (
            <div
              key={`${product.id}-${item.color}`}
              className="flex gap-4 p-5"
            >
              <Link
                href={`/product/${product.slug}`}
                className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted/50"
              >
                <Image
                  src={product.image || '/placeholder.svg'}
                  alt={product.name}
                  fill
                  sizes="96px"
                  className="object-contain p-2"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/product/${product.slug}`}
                      className="font-medium hover:text-primary"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {item.color}
                      {product.storage ? ` · ${product.storage}` : ''}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold tabular-nums">
                    {formatNaira(product.price * item.quantity)}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <div className="flex items-center rounded-lg border">
                    <button
                      onClick={() =>
                        updateQuantity(
                          product.id,
                          item.color,
                          item.quantity - 1,
                        )
                      }
                      className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(
                          product.id,
                          item.color,
                          item.quantity + 1,
                        )
                      }
                      className="flex size-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                      aria-label="Increase quantity"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(product.id, item.color)}
                    className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-xl border bg-card p-6">
            <h2 className="font-serif text-lg font-semibold">Order summary</h2>

            {remaining > 0 && (
              <div className="mt-4 rounded-lg bg-primary/10 p-3 text-sm text-primary">
                Add {formatNaira(remaining)} more for free delivery.
              </div>
            )}

            <div className="mt-4 flex flex-col gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'Free' : formatNaira(shipping)}
                </span>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="flex items-center justify-between">
              <span className="font-medium">Total</span>
              <span className="font-serif text-xl font-semibold tabular-nums">
                {formatNaira(total)}
              </span>
            </div>

            <Button size="lg" className="mt-5 w-full" data-icon="inline-start">
              <Lock />
              Checkout with Paystack
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Secure checkout. Cards, transfers & USSD supported.
            </p>

            <Button
              variant="ghost"
              className="mt-2 w-full"
              render={<Link href="/shop" />}
            >
              Continue shopping
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

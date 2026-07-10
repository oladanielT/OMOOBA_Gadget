'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  CreditCard,
  Headphones,
  Landmark,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { formatNaira } from '@/lib/products'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

const FREE_SHIPPING_THRESHOLD = 500000
const SHIPPING_FEE = 5000

export function CartView() {
  const { detailed, subtotal, updateQuantity, removeItem, count } = useCart()

  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100),
  )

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
    <div className="bg-muted/20">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-primary">
              Review order
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Shopping Bag
            </h1>
            <p className="mt-2 text-muted-foreground">
              {count} {count === 1 ? 'item' : 'items'} ready for checkout
            </p>
          </div>
          <Button variant="outline" render={<Link href="/shop" />}>
            Continue shopping
          </Button>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0 space-y-6">
            <div className="rounded-lg border bg-card">
              <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div>
                  <h2 className="text-lg font-semibold">Items in your bag</h2>
                  <p className="text-sm text-muted-foreground">
                    Confirm quantity, color, and device details before payment.
                  </p>
                </div>
                <div className="rounded-lg bg-secondary px-3 py-2 text-sm font-medium tabular-nums">
                  {formatNaira(subtotal)}
                </div>
              </div>

              <div className="divide-y">
                {detailed.map(({ item, product }) => (
                  <div
                    key={`${product.id}-${item.color}`}
                    className="grid gap-4 p-4 sm:grid-cols-[112px_minmax(0,1fr)] sm:p-5"
                  >
                    <Link
                      href={`/product/${product.slug}`}
                      className="relative aspect-square w-28 overflow-hidden rounded-lg bg-muted/60 sm:w-full"
                    >
                      <Image
                        src={product.image || '/placeholder.svg'}
                        alt={product.name}
                        fill
                        sizes="(min-width: 640px) 112px, 112px"
                        className="object-contain p-3"
                      />
                    </Link>

                    <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_150px]">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-accent/10 px-2 py-1 text-xs font-medium text-accent-foreground">
                            {product.condition}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {product.brand}
                          </span>
                        </div>
                        <Link
                          href={`/product/${product.slug}`}
                          className="mt-2 block text-base font-semibold hover:text-primary"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {item.color}
                          {product.storage ? ` / ${product.storage}` : ''}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <div className="flex h-9 items-center rounded-lg border bg-background">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  product.id,
                                  item.color,
                                  item.quantity - 1,
                                )
                              }
                              className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="w-10 text-center text-sm tabular-nums">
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
                              className="flex size-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                              aria-label="Increase quantity"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(product.id, item.color)}
                            className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="flex items-end justify-between gap-3 md:flex-col md:items-end">
                        <div className="text-left md:text-right">
                          <p className="text-xs text-muted-foreground">
                            Item total
                          </p>
                          <p className="font-semibold tabular-nums">
                            {formatNaira(product.price * item.quantity)}
                          </p>
                        </div>
                        <p className="text-sm text-muted-foreground tabular-nums">
                          {formatNaira(product.price)} each
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg border bg-card p-4">
                <Truck className="size-5 text-primary" />
                <h3 className="mt-3 font-semibold">Flexible delivery</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pickup, standard, express, and insured delivery are selected
                  at checkout.
                </p>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <ShieldCheck className="size-5 text-primary" />
                <h3 className="mt-3 font-semibold">Device checks</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Orders are confirmed before dispatch so the exact variant is
                  protected.
                </p>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <Headphones className="size-5 text-primary" />
                <h3 className="mt-3 font-semibold">Checkout support</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Need help with transfer or pickup? Support can confirm your
                  order after payment.
                </p>
              </div>
            </div>
          </div>

          <aside className="xl:sticky xl:top-28 xl:self-start">
            <div className="space-y-4 rounded-lg border bg-card p-4 shadow-sm sm:p-6">
              <div>
                <h2 className="text-lg font-semibold">Order summary</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Final delivery options and tax are calculated on checkout.
                </p>
              </div>

              <div className="rounded-lg border bg-background p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">
                    {remaining > 0
                      ? 'Free delivery progress'
                      : 'Free delivery unlocked'}
                  </span>
                  <span className="tabular-nums">{freeDeliveryProgress}%</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${freeDeliveryProgress}%` }}
                  />
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  {remaining > 0
                    ? `Add ${formatNaira(remaining)} more for free delivery.`
                    : 'Your bag qualifies for free standard delivery.'}
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium tabular-nums">
                    {formatNaira(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">
                    Estimated delivery
                  </span>
                  <span className="font-medium tabular-nums">
                    {shipping === 0 ? 'Free' : formatNaira(shipping)}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-4">
                <span className="font-semibold">Estimated total</span>
                <span className="font-serif text-2xl font-semibold tabular-nums">
                  {formatNaira(total)}
                </span>
              </div>

              <Button
                size="lg"
                className="h-11 w-full"
                data-icon="inline-end"
                render={<Link href="/checkout" />}
              >
                Proceed to checkout
                <ArrowRight />
              </Button>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Lock className="size-4" />
                Secure checkout with verified payment options.
              </div>

              <div className="grid gap-2 pt-2">
                <div className="flex items-center gap-3 rounded-lg border bg-background p-3">
                  <CreditCard className="size-4 text-primary" />
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">Paystack</p>
                    <p className="text-muted-foreground">
                      Card, bank transfer, USSD, and mobile money.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg border bg-background p-3">
                  <Landmark className="size-4 text-primary" />
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">Moniepoint / bank transfer</p>
                    <p className="text-muted-foreground">
                      Manual or virtual-account payment confirmation.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg border bg-background p-3">
                  <Store className="size-4 text-primary" />
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">Pay on pickup</p>
                    <p className="text-muted-foreground">
                      Reserve items and complete payment in store.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

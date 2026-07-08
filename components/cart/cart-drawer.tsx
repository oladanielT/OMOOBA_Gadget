'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { formatNaira } from '@/lib/products'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'

export function CartDrawer() {
  const {
    isOpen,
    setOpen,
    detailed,
    subtotal,
    count,
    updateQuantity,
    removeItem,
  } = useCart()

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="flex items-center gap-2 font-serif text-lg">
            <ShoppingBag className="size-4 text-primary" />
            Your Bag
            {count > 0 && (
              <span className="text-muted-foreground">({count})</span>
            )}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Items in your shopping bag
          </SheetDescription>
        </SheetHeader>

        {detailed.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-muted">
              <ShoppingBag className="size-6 text-muted-foreground" />
            </div>
            <p className="font-medium">Your bag is empty</p>
            <p className="text-sm text-muted-foreground text-balance">
              Discover premium devices worthy of royalty.
            </p>
            <Button
              className="mt-2"
              variant="outline"
              render={<Link href="/shop" onClick={() => setOpen(false)} />}
            >
              Start shopping
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
              <ul className="flex flex-col">
                {detailed.map(({ item, product }) => (
                  <li
                    key={`${product.id}-${item.color}`}
                    className="flex gap-3 border-b p-5"
                  >
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={() => setOpen(false)}
                      className="relative size-20 shrink-0 overflow-hidden rounded-md bg-muted"
                    >
                      <Image
                        src={product.image || '/placeholder.svg'}
                        alt={product.name}
                        fill
                        sizes="80px"
                        className="object-contain p-1.5"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {product.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.color}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(product.id, item.color)}
                          className="text-muted-foreground transition-colors hover:text-destructive"
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                        <div className="flex items-center rounded-md border">
                          <button
                            onClick={() =>
                              updateQuantity(
                                product.id,
                                item.color,
                                item.quantity - 1,
                              )
                            }
                            className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm tabular-nums">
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
                            className="flex size-7 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                            aria-label="Increase quantity"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                        <p className="text-sm font-semibold tabular-nums">
                          {formatNaira(product.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold tabular-nums">
                  {formatNaira(subtotal)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Shipping & taxes calculated at checkout.
              </p>
              <Separator className="my-4" />
              <div className="flex flex-col gap-2">
                <Button
                  size="lg"
                  className="w-full"
                  render={<Link href="/cart" onClick={() => setOpen(false)} />}
                >
                  Checkout
                </Button>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => setOpen(false)}
                >
                  Continue shopping
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

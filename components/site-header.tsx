'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { useCart } from '@/components/cart/cart-provider'
import { CartDrawer } from '@/components/cart/cart-drawer'
import { ThemeToggle } from '@/components/theme-toggle'
import { getCategories } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { SearchDialog } from '@/components/search-dialog'

const SECONDARY_LINKS = [
  { label: 'Repairs', href: '/shop' },
  { label: 'Trade-In', href: '/shop' },
  { label: 'Student Deals', href: '/shop' },
]

export function SiteHeader() {
  const { count, setOpen } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [categories, setCategories] = useState<any[]>([])

  // Fetch categories on mount
  useState(() => {
    getCategories().then(setCategories)
  })

  const navLinks = [
    { label: 'Shop All', href: '/shop' },
    ...categories.map((c) => ({
      label: c.label,
      href: `/shop?category=${c.id}`,
    })),
  ]

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      {/* Announcement bar */}
      <div className="bg-foreground text-background">
        <p className="mx-auto max-w-7xl px-4 py-2 text-center text-xs font-medium tracking-wide">
          Free next-day delivery in Lagos & Abuja on orders over{' '}
          {'\u20A6'}500,000
        </p>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <button
          className="lg:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>

        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary font-serif text-lg font-semibold text-primary-foreground">
            O
          </span>
          <span className="font-serif text-xl font-semibold tracking-tight">
            OMOOBA
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <SearchDialog />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Account"
            className="hidden sm:inline-flex"
            asChild
          >
            <Link href="/login">
              <User className="size-5" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => setOpen(true)}
            aria-label={`Cart, ${count} items`}
          >
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground tabular-nums">
                {count}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Secondary services bar */}
      <div className="hidden border-t border-border/60 lg:block">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-2">
          {SECONDARY_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
          <span className="ml-auto text-xs text-muted-foreground">
            Genuine devices · Warranty-backed · Paystack secured
          </span>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-4/5 max-w-xs flex-col bg-background p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="font-serif text-lg font-semibold">OMOOBA</span>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="mt-6 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 border-t pt-4">
              <p className="px-3 pb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Services
              </p>
              <nav className="flex flex-col gap-1">
                {SECONDARY_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}

      <CartDrawer />
    </header>
  )
}

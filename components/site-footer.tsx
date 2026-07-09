'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getCategories } from '@/lib/api'

type FooterLink = {
  label: string
  href: string
}

export function SiteFooter() {
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    getCategories().then(setCategories)
  }, [])

  const footerColumns = [
    {
      title: 'Shop',
      links: categories.map((c: any) => ({
        label: c.label,
        href: `/shop?category=${c.id}`,
      })),
    },
    {
      title: 'Services',
      links: [
        { label: 'Repairs', href: '/repairs' },
        { label: 'Trade-In', href: '/trade-in' },
        { label: 'Student Deals', href: '/shop?studentDeal=true' },
        { label: 'Track Order', href: '/dashboard/orders' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About OMOOBA', href: '/shop' },
        { label: 'Store Locations', href: '/shop' },
        { label: 'Careers', href: '/shop' },
        { label: 'Contact', href: '/shop' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Warranty', href: '/shop' },
        { label: 'Returns & Refunds', href: '/shop' },
        { label: 'Delivery', href: '/shop' },
        { label: 'FAQs', href: '/shop' },
      ],
    },
  ]

  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-md bg-primary font-serif text-lg font-semibold text-primary-foreground">
                O
              </span>
              <span className="font-serif text-xl font-semibold">OMOOBA</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground text-pretty">
              Nigeria&apos;s premium destination for authentic gadgets. Genuine
              devices, warranty-backed, delivered like royalty.
            </p>
          </div>

          {footerColumns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold">{col.title}</h3>
              <ul className="mt-4 flex flex-col gap-3">
                {col.links.map((link: FooterLink) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} OMOOBA. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <Link href="/shop" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/shop" className="hover:text-foreground">
              Terms
            </Link>
            <span>Secured by Paystack</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

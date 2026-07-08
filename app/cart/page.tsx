import { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { CartView } from '@/components/cart/cart-view'

export const metadata: Metadata = {
  title: 'Shopping Bag — OMOOBA',
  description: 'Review your items and proceed to checkout.',
}

export default function CartPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <CartView />
      </main>
      <SiteFooter />
    </div>
  )
}

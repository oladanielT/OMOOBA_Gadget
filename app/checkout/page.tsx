import { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { CheckoutForm } from '@/components/checkout/checkout-form'

export const metadata: Metadata = {
  title: 'Secure Checkout — OMOOBA',
  description: 'Complete your purchase securely.',
}

export default function CheckoutPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-muted/20">
      <SiteHeader />
      <main className="flex-1">
        <CheckoutForm />
      </main>
      <SiteFooter />
    </div>
  )
}

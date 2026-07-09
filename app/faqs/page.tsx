import { CustomerInfoPage } from '@/components/customer-info-page'

export default function FaqsPage() {
  return (
    <CustomerInfoPage
      eyebrow="Help"
      title="FAQs"
      description="Quick answers for common OMOOBA shopping, repair, trade-in, and delivery questions."
      points={[
        'Can I track my order? Yes, sign in and open your order dashboard.',
        'Can I trade in a device? Yes, submit a trade-in request and wait for admin valuation.',
        'Can I submit repairs online? Yes, use the repair request page and track the ticket from your dashboard.',
      ]}
    />
  )
}

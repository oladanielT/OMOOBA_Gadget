import { CustomerInfoPage } from '@/components/customer-info-page'

export default function ContactPage() {
  return (
    <CustomerInfoPage
      eyebrow="Support"
      title="Contact OMOOBA"
      description="Reach the OMOOBA team for product questions, delivery support, warranty claims, repairs, and trade-ins."
      points={[
        'For order support, sign in and check your dashboard order history first.',
        'For repairs, use the repair request form so the admin team can assign and update a ticket.',
        'For trade-ins, submit device details online and wait for valuation from the team.',
      ]}
    />
  )
}

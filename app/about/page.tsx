import { CustomerInfoPage } from '@/components/customer-info-page'

export default function AboutPage() {
  return (
    <CustomerInfoPage
      eyebrow="Company"
      title="About OMOOBA"
      description="OMOOBA helps customers buy authentic phones, laptops, accessories, repairs, and trade-ins with clear pricing and warranty-backed support."
      points={[
        'Every listed device is checked for authenticity before it reaches the storefront.',
        'Customers can shop online, track orders, submit repairs, and request trade-in valuations from one account.',
        'Admin teams manage products, inventory, orders, repairs, reviews, and customers from the same backend.',
      ]}
    />
  )
}

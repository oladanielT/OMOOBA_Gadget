import { CustomerInfoPage } from '@/components/customer-info-page'

export default function DeliveryPage() {
  return (
    <CustomerInfoPage
      eyebrow="Delivery"
      title="Delivery"
      description="Delivery fees and timelines are confirmed during checkout based on address and order details."
      points={[
        'Lagos and Abuja orders may qualify for next-day delivery when stock is available.',
        'Other locations are handled by scheduled courier delivery.',
        'Order status updates appear in your customer dashboard after payment is verified.',
      ]}
    />
  )
}

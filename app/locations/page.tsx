import { CustomerInfoPage } from '@/components/customer-info-page'

export default function LocationsPage() {
  return (
    <CustomerInfoPage
      eyebrow="Visit"
      title="Store Locations"
      description="Visit OMOOBA for device pickup, repairs, trade-in inspection, and product advice."
      points={[
        'Main store: Ile-Ife, Osun State.',
        'Pickup and delivery options are confirmed during checkout.',
        'For repairs and trade-ins, submit a request online before visiting so the service team can prepare your ticket.',
      ]}
    />
  )
}

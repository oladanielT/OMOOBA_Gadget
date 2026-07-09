import { CustomerInfoPage } from '@/components/customer-info-page'

export default function ReturnsPage() {
  return (
    <CustomerInfoPage
      eyebrow="Support"
      title="Returns & Refunds"
      description="Returns are reviewed against the product condition, delivery status, and warranty terms."
      points={[
        'Report delivery issues as soon as possible from your customer account or contact channel.',
        'Returned devices must include original accessories and must not show new damage after delivery.',
        'Approved refunds are processed through the original payment channel when possible.',
      ]}
    />
  )
}

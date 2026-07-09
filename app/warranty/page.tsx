import { CustomerInfoPage } from '@/components/customer-info-page'

export default function WarrantyPage() {
  return (
    <CustomerInfoPage
      eyebrow="Support"
      title="Warranty"
      description="OMOOBA warranty coverage depends on product condition, manufacturer terms, and service eligibility."
      points={[
        'New devices include manufacturer-backed warranty where applicable.',
        'Certified pre-owned devices include OMOOBA inspection and stated warranty coverage.',
        'Warranty claims may require proof of purchase, device inspection, and matching serial or order records.',
      ]}
    />
  )
}

import { CustomerInfoPage } from '@/components/customer-info-page'

export default function TermsPage() {
  return (
    <CustomerInfoPage
      eyebrow="Legal"
      title="Terms"
      description="Using OMOOBA means accepting the store terms for purchases, account access, warranty, repairs, trade-ins, and payment verification."
      points={[
        'Orders are confirmed after successful backend payment verification.',
        'Product availability depends on live inventory and may change before checkout completes.',
        'Repair and trade-in valuations are subject to physical inspection and admin approval.',
      ]}
    />
  )
}

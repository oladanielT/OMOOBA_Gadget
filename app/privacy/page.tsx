import { CustomerInfoPage } from '@/components/customer-info-page'

export default function PrivacyPage() {
  return (
    <CustomerInfoPage
      eyebrow="Legal"
      title="Privacy"
      description="OMOOBA uses customer information to manage accounts, orders, repairs, trade-ins, support, and secure payment processing."
      points={[
        'Account and order information is used to provide customer service and fulfillment.',
        'Payment processing is handled through Paystack and verified by the backend.',
        'Customer records should only be accessed by authorized admin users.',
      ]}
    />
  )
}

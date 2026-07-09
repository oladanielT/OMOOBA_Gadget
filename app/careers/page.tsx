import { CustomerInfoPage } from '@/components/customer-info-page'

export default function CareersPage() {
  return (
    <CustomerInfoPage
      eyebrow="Careers"
      title="Work With OMOOBA"
      description="We are building a reliable gadget retail and service operation for customers across Nigeria."
      points={[
        'Open roles will appear here as the team expands.',
        'Retail, repair, logistics, and customer support experience are useful for future openings.',
        'Send your interest through the contact page with your area of expertise.',
      ]}
    />
  )
}

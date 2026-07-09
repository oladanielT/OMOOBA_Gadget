import { MessageCircle } from 'lucide-react'

export function WhatsAppCTA() {
  const phoneNumber = '2348000000000' // Replace with actual business number
  const defaultMessage = encodeURIComponent('Hello OMOOBA! I need help with an order or product.')

  return (
    <a
      href={`https://wa.me/${phoneNumber}?text=${defaultMessage}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 print:hidden"
      aria-label="Chat with us on WhatsApp"
    >
      <MessageCircle className="h-7 w-7" />
      
      {/* Optional: Add a pulse animation ring */}
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-30"></span>
    </a>
  )
}

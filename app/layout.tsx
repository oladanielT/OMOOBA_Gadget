import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Manrope, Fraunces } from 'next/font/google'
import { CartProvider } from '@/components/cart/cart-provider'
import { WhatsAppCTA } from '@/components/whatsapp-cta'
import { LoadingBar } from '@/components/loading-bar'
import { ToastProvider } from '@/components/ui/toast'
import './globals.css'

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'OMOOBA — Premium Gadgets, Delivered Royally',
  description:
    'OMOOBA is Nigeria\u2019s premium destination for authentic smartphones, laptops and accessories. Genuine devices, warranty-backed, delivered fast.',
  applicationName: 'OMOOBA',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    shortcut: '/icon-light-32x32.png',
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f3ee' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1814' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${fraunces.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        
        <CartProvider>
          <LoadingBar />
          {children}
        </CartProvider>
        <ToastProvider />
        <WhatsAppCTA />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

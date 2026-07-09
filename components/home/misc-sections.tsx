import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const BRANDS = ['Apple', 'Samsung', 'Google', 'Sony', 'Dell', 'Microsoft', 'HP', 'Lenovo']

export function PopularBrands() {
  return (
    <section className="border-y bg-background py-16">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <h2 className="font-serif text-3xl font-semibold tracking-tight">Shop by Brand</h2>
        <div className="mt-10 flex flex-wrap justify-center gap-8 opacity-70 grayscale">
          {BRANDS.map(brand => (
            <span key={brand} className="text-xl font-bold uppercase tracking-widest hover:text-primary hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer">
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Testimonials() {
  return (
    <section className="bg-muted/30 py-16">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="text-center font-serif text-3xl font-semibold tracking-tight">What our customers say</h2>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="rounded-xl border bg-background p-6 shadow-sm">
              <div className="flex text-amber-500 mb-4">
                {'★'.repeat(5)}
              </div>
              <p className="text-muted-foreground italic mb-6">
                "OMOOBA delivered my MacBook Pro in pristine condition. Their customer service is unmatched in Ile-Ife. I highly recommend them for genuine gadgets."
              </p>
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary">
                  JD
                </div>
                <div>
                  <p className="text-sm font-medium">John Doe</p>
                  <p className="text-xs text-muted-foreground">Student, OAU</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function StoreGallery() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl font-semibold tracking-tight">Inside OMOOBA</h2>
          <p className="mt-2 text-muted-foreground">Experience our premium retail space in Ile-Ife</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="aspect-square bg-muted rounded-xl relative overflow-hidden md:col-span-2 md:row-span-2">
            <div className="absolute inset-0 bg-primary/5 flex items-center justify-center text-muted-foreground">Main Store View</div>
          </div>
          <div className="aspect-square bg-muted rounded-xl relative overflow-hidden">
             <div className="absolute inset-0 bg-primary/5 flex items-center justify-center text-muted-foreground">Repair Desk</div>
          </div>
          <div className="aspect-square bg-muted rounded-xl relative overflow-hidden">
             <div className="absolute inset-0 bg-primary/5 flex items-center justify-center text-muted-foreground">Laptops Display</div>
          </div>
          <div className="aspect-square bg-muted rounded-xl relative overflow-hidden md:col-span-2">
             <div className="absolute inset-0 bg-primary/5 flex items-center justify-center text-muted-foreground">Accessories Wall</div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function VisitStore({ settings }: { settings?: any }) {
  const address = settings?.address || '123 Mayfair Road, Ile-Ife, Osun State'
  const hours = settings?.workingHours || 'Mon - Sat: 9:00 AM - 6:00 PM'
  const phone = settings?.phone || '+234 800 000 0000'
  const email = settings?.email || 'hello@omooba.com'
  
  const mapQuery = encodeURIComponent(address)
  const mapUrl = `https://www.google.com/maps?q=${mapQuery}`
  const iframeUrl = settings?.mapIframeUrl || `https://www.google.com/maps?q=${mapQuery}&output=embed`
  const bgImage = settings?.visitUsBgImage

  return (
    <section className="relative py-24 text-white overflow-hidden">
      {/* Dynamic Background Image overlay with dark gradient */}
      <div className="absolute inset-0 z-0">
        {bgImage ? (
          <Image src={bgImage} alt="Visit OMOOBA" fill className="object-cover" />
        ) : (
          <div className="w-full h-full bg-foreground" />
        )}
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <h2 className="font-serif text-4xl font-semibold tracking-tight">Visit our store</h2>
          <p className="mt-4 text-white/80 max-w-md text-lg">
            Come experience the latest gadgets in person. Our expert staff are ready to help you find the perfect device.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-6">
            <div>
              <p className="font-medium text-orange-400">Address</p>
              <p className="text-white/80 mt-1">{address}</p>
            </div>
            <div>
              <p className="font-medium text-orange-400">Hours</p>
              <p className="text-white/80 mt-1">{hours}</p>
            </div>
            <div>
              <p className="font-medium text-orange-400">Phone</p>
              <p className="text-white/80 mt-1">{phone}</p>
            </div>
            <div>
              <p className="font-medium text-orange-400">Email</p>
              <p className="text-white/80 mt-1">{email}</p>
            </div>
          </div>
          <a 
            href={mapUrl} 
            target="_blank" 
            rel="noreferrer"
            className="mt-10 inline-flex items-center justify-center bg-orange-500 hover:bg-orange-600 text-white rounded-full px-8 py-4 text-lg font-medium transition-colors"
          >
            Get Directions
          </a>
        </div>
        <div className="aspect-[4/3] md:aspect-square lg:aspect-video overflow-hidden rounded-3xl border-2 border-white/10 shadow-2xl relative">
          <iframe
            title="Map to OMOOBA store"
            src={iframeUrl}
            className="absolute inset-0 h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  )
}

export function FAQ() {
  const faqs = [
    { q: 'Do you offer warranty on your products?', a: 'Yes, all our new devices come with a standard 12-month manufacturer warranty. Certified UK used devices include a 6-month OMOOBA warranty.' },
    { q: 'Can I trade in my old device?', a: 'Absolutely. We offer a trade-in program where you can exchange your old gadget for store credit towards a new purchase.' },
    { q: 'How long does delivery take?', a: 'We offer next-day delivery within Osun State and 2-3 working days for other states across Nigeria.' },
    { q: 'Do you offer student discounts?', a: 'Yes, we have special deals for students with valid IDs. Check out our Student Deals section for current offers.' },
  ]
  return (
    <section className="py-16 bg-muted/30">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-center font-serif text-3xl font-semibold tracking-tight mb-10">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left font-medium">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}

export function Newsletter() {
  return (
    <section className="py-24 border-t">
      <div className="mx-auto max-w-2xl px-4 text-center">
        <h2 className="font-serif text-3xl font-semibold tracking-tight">Join the OMOOBA community</h2>
        <p className="mt-4 text-muted-foreground">
          Subscribe to our newsletter for exclusive tech tips, early access to sales, and student offers.
        </p>
        <form className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input type="email" placeholder="Enter your email" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 flex-1" required />
          <Button type="submit">Subscribe</Button>
        </form>
      </div>
    </section>
  )
}

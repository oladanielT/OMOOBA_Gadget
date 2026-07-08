import Link from 'next/link'
import { BadgeCheck, CreditCard, Headphones, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'

const PROPS = [
  {
    icon: BadgeCheck,
    title: 'Genuine guaranteed',
    description: 'Every device is authentic and warranty-backed.',
  },
  {
    icon: Truck,
    title: 'Fast delivery',
    description: 'Next-day dispatch across Nigeria.',
  },
  {
    icon: CreditCard,
    title: 'Secure payment',
    description: 'Paystack-secured checkout & flexible plans.',
  },
  {
    icon: Headphones,
    title: 'Real support',
    description: 'Talk to specialists 7 days a week.',
  },
]

export function ValueProps() {
  return (
    <section className="border-t bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROPS.map((prop) => (
            <div key={prop.title} className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <prop.icon className="size-5" />
              </span>
              <div>
                <h3 className="font-medium">{prop.title}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground text-pretty">
                  {prop.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 overflow-hidden rounded-3xl bg-foreground px-6 py-12 text-center text-background sm:px-12">
          <h2 className="mx-auto max-w-2xl text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready for an upgrade fit for royalty?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-pretty text-background/70">
            Join thousands of Nigerians who trust OMOOBA for authentic devices
            and unbeatable service.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button size="lg" render={<Link href="/shop" />}>
              Start shopping
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-background/30 bg-transparent text-background hover:bg-background/10 hover:text-background"
              render={<Link href="/shop?category=laptops" />}
            >
              Browse laptops
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

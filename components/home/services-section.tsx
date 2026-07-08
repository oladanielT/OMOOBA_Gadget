import Link from 'next/link'
import { GraduationCap, RefreshCw, Wrench } from 'lucide-react'

const SERVICES = [
  {
    icon: Wrench,
    title: 'Expert Repairs',
    description:
      'Screen, battery and board-level repairs by certified technicians. Book online and track your device in real time.',
    cta: 'Book a repair',
  },
  {
    icon: RefreshCw,
    title: 'Trade-In & Upgrade',
    description:
      'Get instant value for your old device and put it towards your next upgrade. Fair quotes, no haggling.',
    cta: 'Get a quote',
  },
  {
    icon: GraduationCap,
    title: 'Student Deals',
    description:
      'Verify your student status and unlock exclusive pricing on laptops, tablets and accessories all year round.',
    cta: 'Verify & save',
  },
]

export function ServicesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <div className="max-w-xl">
        <h2 className="font-serif text-3xl font-semibold tracking-tight">
          More than a store
        </h2>
        <p className="mt-2 text-muted-foreground text-pretty">
          OMOOBA keeps you covered long after checkout, with services built
          around your devices.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {SERVICES.map((service) => (
          <div
            key={service.title}
            className="flex flex-col rounded-2xl border bg-card p-6"
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <service.icon className="size-5" />
            </span>
            <h3 className="mt-4 font-serif text-xl font-semibold">
              {service.title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground text-pretty">
              {service.description}
            </p>
            <Link
              href="/shop"
              className="mt-4 text-sm font-medium text-primary hover:underline"
            >
              {service.cta} &rarr;
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}

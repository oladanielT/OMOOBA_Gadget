import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

type CustomerInfoPageProps = {
  title: string
  eyebrow: string
  description: string
  points: string[]
}

export function CustomerInfoPage({
  title,
  eyebrow,
  description,
  points,
}: CustomerInfoPageProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-12 sm:py-16">
        <section className="mx-auto max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            {description}
          </p>
          <div className="mt-8 divide-y rounded-lg border bg-card">
            {points.map((point) => (
              <p key={point} className="p-4 text-sm leading-6 text-muted-foreground">
                {point}
              </p>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

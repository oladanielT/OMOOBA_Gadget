import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getCategories } from '@/lib/api'

const CATEGORY_IMAGES: Record<string, string> = {
  phones: '/products/iphone-pro.png',
  laptops: '/products/laptop-pro.png',
  tablets: '/products/tablet.png',
  audio: '/products/headphones.png',
  wearables: '/products/smartwatch.png',
}

export async function CategoryShowcase() {
  const categories = await getCategories()

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-semibold tracking-tight">
            Shop by category
          </h2>
          <p className="mt-2 text-muted-foreground">
            Find exactly what you&apos;re looking for.
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {categories.map((cat: any, i: number) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.id}`}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-card p-6 transition-all hover:border-primary/40 hover:shadow-lg ${
              i === 0 ? 'col-span-2 lg:col-span-1 lg:row-span-2' : ''
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-serif text-xl font-semibold">
                  {cat.label}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {cat.blurb}
                </p>
              </div>
              <span className="flex size-9 items-center justify-center rounded-full border transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="size-4" />
              </span>
            </div>
            <div
              className={`relative mt-4 w-full ${
                i === 0 ? 'aspect-square lg:aspect-[3/4]' : 'aspect-[3/2]'
              }`}
            >
              <Image
                src={CATEGORY_IMAGES[cat.id] || '/placeholder.svg'}
                alt={cat.label}
                fill
                sizes="(max-width: 1024px) 50vw, 33vw"
                className="object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

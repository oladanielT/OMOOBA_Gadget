import { Suspense } from 'react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ShopBrowser } from '@/components/shop/shop-browser'
import { getProducts, getCategories, getBrands } from '@/lib/api'

export default async function ShopPage({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string; brand?: string; search?: string; studentDeal?: string }>
}) {
  const params = await searchParams
  const products = await getProducts(params)
  const categories = await getCategories()
  const brands = await getBrands()

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <ShopBrowser initialProducts={products} categories={categories} brands={brands} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  )
}

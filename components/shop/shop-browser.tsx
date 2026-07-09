'use client'

import { useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { SlidersHorizontal, X } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import type { Product } from '@/lib/products'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

type CategoryDef = { id: string, label: string, blurb?: string }

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating'

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'featured', label: 'Featured' },
  { key: 'price-asc', label: 'Price: Low to High' },
  { key: 'price-desc', label: 'Price: High to Low' },
  { key: 'rating', label: 'Top Rated' },
]

export function ShopBrowser({ 
  initialProducts = [], 
  categories = [], 
  brands = [] 
}: { 
  initialProducts?: Product[], 
  categories?: CategoryDef[], 
  brands?: string[] 
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeCategory = searchParams.get('category')

  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [selectedCondition, setSelectedCondition] = useState<string>('')
  const [selectedStorage, setSelectedStorage] = useState<string>('')
  const [maxPrice, setMaxPrice] = useState<number | ''>('')
  
  const [sort, setSort] = useState<SortKey>('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const activeCategoryLabel = categories.find(
    (c) => c.id === activeCategory,
  )?.label

  function setCategory(category: string | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (category) {
      params.set('category', category)
    } else {
      params.delete('category')
    }
    router.push(`/shop?${params.toString()}`)
  }

  function toggleBrand(brand: string) {
    setSelectedBrands((prev) =>
      prev.includes(brand)
        ? prev.filter((b) => b !== brand)
        : [...prev, brand],
    )
  }

  const filtered = useMemo(() => {
    let result = [...initialProducts]
    if (activeCategory) {
      result = result.filter((p) => p.category === activeCategory)
    }
    if (selectedBrands.length > 0) {
      result = result.filter((p) => selectedBrands.includes(p.brand))
    }
    if (selectedCondition) {
      result = result.filter((p) => p.condition === selectedCondition)
    }
    if (selectedStorage) {
      result = result.filter((p) => p.storage?.includes(selectedStorage))
    }
    if (maxPrice !== '') {
      result = result.filter((p) => p.price <= maxPrice)
    }
    if (inStockOnly) {
      result = result.filter((p) => p.inStock)
    }

    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        result.sort((a, b) => b.price - a.price)
        break
      case 'rating':
        result.sort((a, b) => b.rating - a.rating)
        break
      default:
        result.sort(
          (a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0) || b.rating - a.rating,
        )
    }
    return result
  }, [activeCategory, selectedBrands, inStockOnly, sort, selectedCondition, selectedStorage, maxPrice])

  const filtersContent = (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-sm font-semibold">Category</h3>
        <div className="mt-3 flex flex-col gap-1">
          <button
            onClick={() => setCategory(null)}
            className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
              !activeCategory
                ? 'bg-primary/10 font-medium text-primary'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            All products
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
                activeCategory === cat.id
                  ? 'bg-primary/10 font-medium text-primary'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-sm font-semibold">Brand</h3>
        <div className="mt-3 flex flex-col gap-2">
          {brands.map((brand) => (
            <label
              key={brand}
              className="flex cursor-pointer items-center gap-2.5 text-sm"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="size-4 rounded border-border accent-primary"
              />
              <span
                className={
                  selectedBrands.includes(brand)
                    ? 'font-medium'
                    : 'text-muted-foreground'
                }
              >
                {brand}
              </span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-sm font-semibold">Condition</h3>
        <div className="mt-3 flex flex-col gap-2">
          {['NEW', 'UK_USED'].map((cond) => (
            <label key={cond} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="radio"
                name="condition"
                checked={selectedCondition === cond}
                onChange={() => setSelectedCondition(cond)}
                className="size-4 accent-primary"
              />
              <span className={selectedCondition === cond ? 'font-medium' : 'text-muted-foreground'}>
                {cond === 'NEW' ? 'Brand New' : 'UK Used'}
              </span>
            </label>
          ))}
          {selectedCondition && (
            <button onClick={() => setSelectedCondition('')} className="text-left text-xs text-primary hover:underline">Clear</button>
          )}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-sm font-semibold">Storage</h3>
        <div className="mt-3 flex flex-col gap-2">
          {['64GB', '128GB', '256GB', '512GB', '1TB'].map((st) => (
            <label key={st} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="radio"
                name="storage"
                checked={selectedStorage === st}
                onChange={() => setSelectedStorage(st)}
                className="size-4 accent-primary"
              />
              <span className={selectedStorage === st ? 'font-medium' : 'text-muted-foreground'}>
                {st}
              </span>
            </label>
          ))}
          {selectedStorage && (
            <button onClick={() => setSelectedStorage('')} className="text-left text-xs text-primary hover:underline">Clear</button>
          )}
        </div>
      </div>

      <Separator />

      <div>
        <h3 className="text-sm font-semibold flex justify-between">
          Max Price 
          <span className="font-normal text-muted-foreground">{maxPrice ? `₦${maxPrice.toLocaleString()}` : ''}</span>
        </h3>
        <div className="mt-3">
          <input
            type="range"
            min="10000"
            max="3000000"
            step="10000"
            value={maxPrice === '' ? 3000000 : maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>
      </div>

      <Separator />

      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="size-4 rounded border-border accent-primary"
        />
        <span className={inStockOnly ? 'font-medium' : 'text-muted-foreground'}>
          In stock only
        </span>
      </label>
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      {/* Page heading */}
      <div className="border-b pb-6">
        <p className="text-sm text-muted-foreground">
          Home / Shop{activeCategoryLabel ? ` / ${activeCategoryLabel}` : ''}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          {activeCategoryLabel ?? 'All Products'}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
        </p>
      </div>

      <div className="mt-8 flex gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-32">{filtersContent}</div>
        </aside>

        <div className="flex-1">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-4 pb-6">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileFiltersOpen(true)}
              data-icon="inline-start"
            >
              <SlidersHorizontal />
              Filters
            </Button>
            <div className="ml-auto flex items-center gap-2">
              <label className="text-sm text-muted-foreground">Sort</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded-md border bg-background px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-20 text-center">
              <p className="font-medium">No products match your filters</p>
              <p className="text-sm text-muted-foreground">
                Try clearing some filters to see more.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedBrands([])
                  setSelectedCondition('')
                  setSelectedStorage('')
                  setMaxPrice('')
                  setInStockOnly(false)
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filters overlay */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute right-0 top-0 flex h-full w-4/5 max-w-xs flex-col overflow-y-auto bg-background p-5 shadow-xl">
            <div className="flex items-center justify-between pb-4">
              <span className="font-semibold">Filters</span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="size-5" />
              </button>
            </div>
            {filtersContent}
            <Button
              className="mt-6"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {filtered.length} results
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

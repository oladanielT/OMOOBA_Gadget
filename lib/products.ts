export type Product = {
  id: string
  slug: string
  name: string
  brand: string
  category: string
  price: number
  compareAt?: number
  image: string
  condition: string
  rating: number
  reviews: number
  storage?: string
  colors: string[]
  specs: {
    processor?: string
    ram?: string
    storage?: string
    display?: string
    camera?: string
    battery?: string
    warranty?: string
    conditionGrade?: string
    includedAccessories?: string
  }
  badge?: string
  inStock: boolean
  highlights: string[]
  description: string
}

export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

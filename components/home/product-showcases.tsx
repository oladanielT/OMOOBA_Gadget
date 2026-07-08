import { ProductSection } from './product-section'
import { getProducts } from '@/lib/api'

export async function FlashDeals() {
  const products = await getProducts()
  const flashProducts = products.filter(p => p.compareAt && p.compareAt > p.price).slice(0, 4)
  return (
    <ProductSection
      title="Flash Deals"
      subtitle="Limited Time Offers"
      products={flashProducts}
      viewAllLink="/shop?deal=flash"
    />
  )
}

export async function PremiumLaptops() {
  const products = await getProducts({ category: 'laptops' })
  const laptopProducts = products.slice(0, 4)
  return (
    <ProductSection
      title="Premium Laptops"
      subtitle="For work & play"
      products={laptopProducts}
      viewAllLink="/shop?category=laptops"
      backgroundColor="muted"
    />
  )
}

export async function UKUsedDevices() {
  const products = await getProducts()
  const usedProducts = products.filter(p => p.condition !== 'New').slice(0, 4)
  return (
    <ProductSection
      title="UK Used Devices"
      subtitle="Certified Pre-owned"
      products={usedProducts}
      viewAllLink="/shop?condition=used"
    />
  )
}

export async function StudentDeals() {
  const products = await getProducts()
  const studentProducts = products.filter(p => p.price < 1200000).slice(0, 4)
  return (
    <ProductSection
      title="Student Deals"
      subtitle="Campus ready"
      products={studentProducts}
      viewAllLink="/student-deals"
      backgroundColor="muted"
    />
  )
}

export async function Accessories() {
  const products = await getProducts()
  const accessoryProducts = products.filter(p => p.category === 'audio' || p.category === 'wearables').slice(0, 4)
  return (
    <ProductSection
      title="Accessories"
      subtitle="Complete your setup"
      products={accessoryProducts}
      viewAllLink="/shop?category=audio,wearables"
    />
  )
}

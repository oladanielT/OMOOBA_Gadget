import axios from 'axios'
import type { Product } from './products'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function getProducts(params?: { category?: string, brand?: string, search?: string }): Promise<Product[]> {
  try {
    const { data } = await axios.get(`${API_URL}/products`, { params })
    return data.data.map(mapProduct)
  } catch (error) {
    console.error('Failed to fetch products:', error)
    return []
  }
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  try {
    const { data } = await axios.get(`${API_URL}/products/${slug}`)
    return mapProduct(data.data)
  } catch (error) {
    console.error(`Failed to fetch product ${slug}:`, error)
    return undefined
  }
}

export async function getCategories() {
  try {
    const { data } = await axios.get(`${API_URL}/products/categories`)
    return data.data.map((c: any) => ({ id: c.slug, label: c.name, blurb: c.description }))
  } catch (error) {
    console.error('Failed to fetch categories:', error)
    return []
  }
}

export async function getBrands() {
  try {
    const { data } = await axios.get(`${API_URL}/products/brands`)
    return data.data.map((b: any) => b.name)
  } catch (error) {
    console.error('Failed to fetch brands:', error)
    return []
  }
}

export async function getProductById(id: string): Promise<Product | undefined> {
  try {
    const { data } = await axios.get(`${API_URL}/products/id/${id}`)
    return mapProduct(data.data)
  } catch (error) {
    console.error(`Failed to fetch product ${id}:`, error)
    return undefined
  }
}

function mapProduct(p: any): Product {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand?.name || '',
    category: p.category?.slug || '',
    price: Number(p.price),
    compareAt: p.costPrice ? Number(p.costPrice) : undefined,
    image: p.images?.[0]?.imageUrl || '/placeholder.svg',
    condition: p.condition === 'NEW' ? 'New' : 'Certified Pre-owned',
    rating: 4.8, // Mocked rating for now
    reviews: 120, // Mocked reviews for now
    storage: '256GB', // Hardcoded until we add attributes
    colors: ['Standard'], // Hardcoded until we add attributes
    badge: p.featured ? 'Featured' : undefined,
    inStock: p.status === 'ACTIVE',
    highlights: [],
    description: p.description || '',
  }
}

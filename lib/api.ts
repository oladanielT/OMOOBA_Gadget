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

export async function loginUser(credentials: any) {
  const { data } = await axios.post(`${API_URL}/auth/login`, credentials)
  return data
}

export async function registerUser(userData: any) {
  const { data } = await axios.post(`${API_URL}/auth/register`, userData)
  return data
}

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function syncCart(items: any[]) {
  const { data } = await axios.post(`${API_URL}/cart/sync`, { items }, { headers: getAuthHeaders() })
  return data
}

export async function getCart() {
  const { data } = await axios.get(`${API_URL}/cart`, { headers: getAuthHeaders() })
  return data
}

export async function createOrder(orderData: any) {
  const { data } = await axios.post(`${API_URL}/orders`, orderData, { headers: getAuthHeaders() })
  return data
}

export async function getDashboardData() {
  const { data } = await axios.get(`${API_URL}/user/dashboard`, { headers: getAuthHeaders() })
  return data
}

export async function getOrders() {
  const { data } = await axios.get(`${API_URL}/user/orders`, { headers: getAuthHeaders() })
  return data
}

export async function getWishlist() {
  const { data } = await axios.get(`${API_URL}/user/wishlist`, { headers: getAuthHeaders() })
  return data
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

export async function getProductReviews(productId: string) {
  try {
    const { data } = await axios.get(`${API_URL}/products/${productId}/reviews`)
    return data.data
  } catch (error) {
    return []
  }
}

export async function submitProductReview(productId: string, payload: any) {
  const { data } = await axios.post(`${API_URL}/products/${productId}/reviews`, payload, {
    headers: getAuthHeaders()
  })
  return data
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
    rating: p.reviews && p.reviews.length > 0 
      ? Number((p.reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / p.reviews.length).toFixed(1))
      : 0,
    reviews: p.reviews ? p.reviews.length : 0,
    storage: '256GB', // Hardcoded until we add attributes
    colors: ['Standard'], // Hardcoded until we add attributes
    badge: p.featured ? 'Featured' : undefined,
    inStock: p.status === 'ACTIVE',
    highlights: [],
    description: p.description || '',
  }
}

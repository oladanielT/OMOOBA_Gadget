import axios from 'axios'
import type { Product } from './products'
import { supabase } from './supabase'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
export const ASSET_URL = API_URL.replace(/\/api$/, '')

async function getCurrentAccessToken() {
  if (typeof window === 'undefined') return null

  const { data } = await supabase.auth.getSession()
  return data.session?.access_token || localStorage.getItem('token')
}

axios.interceptors.request.use(async (config) => {
  if (typeof config.url === 'string' && config.url.startsWith('http://localhost:5000/api')) {
    config.url = `${API_URL}${config.url.slice('http://localhost:5000/api'.length)}`
  }

  const token = await getCurrentAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const api = axios.create({
  baseURL: API_URL,
})

api.interceptors.request.use(async (config) => {
  const token = await getCurrentAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export async function getProducts(params?: { category?: string, brand?: string, search?: string, studentDeal?: string | boolean }): Promise<Product[]> {
  try {
    let query = supabase
      .from('Product')
      .select(`
        id,
        slug,
        name,
        price,
        costPrice,
        condition,
        featured,
        newArrival,
        studentDeal,
        flashSale,
        status,
        description,
        brand:Brand ( name ),
        category:Category ( slug ),
        images:ProductImage ( imageUrl ),
        reviews:ProductReview ( rating )
      `)
      .eq('status', 'ACTIVE')

    if (params?.category) {
      const { data: cat } = await supabase
        .from('Category')
        .select('id')
        .eq('slug', params.category)
        .maybeSingle()
      if (cat) {
        query = query.eq('categoryId', cat.id)
      }
    }

    if (params?.brand) {
      const { data: brand } = await supabase
        .from('Brand')
        .select('id')
        .eq('name', params.brand)
        .maybeSingle()
      if (brand) {
        query = query.eq('brandId', brand.id)
      }
    }

    if (params?.studentDeal) {
      query = query.eq('studentDeal', true)
    }

    if (params?.search) {
      query = query.ilike('name', `%${params.search}%`)
    }

    const { data, error } = await query

    if (error) throw error

    return (data || []).map(mapProduct)
  } catch (error) {
    console.error('Failed to fetch products from Supabase:', error)
    return []
  }
}

export async function loginUser(credentials: any) {
  const { data } = await api.post('/auth/login', credentials)
  return data
}

export async function registerUser(userData: any) {
  const { data } = await api.post('/auth/register', userData)
  return data
}

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function syncCart(items: any[]) {
  const { data } = await api.post('/cart/sync', { items }, { headers: getAuthHeaders() })
  return data
}

export async function getCart() {
  const { data } = await api.get('/cart', { headers: getAuthHeaders() })
  return data
}

export async function createOrder(orderData: any) {
  const { data } = await api.post('/orders', orderData, { headers: getAuthHeaders() })
  return data
}

export async function verifyPayment(reference: string) {
  const { data } = await api.post('/orders/verify-payment', { reference }, { headers: getAuthHeaders() })
  return data
}

export async function getDashboardData() {
  const { data } = await api.get('/user/dashboard', { headers: getAuthHeaders() })
  return data
}

export async function getProfile() {
  const { data } = await api.get('/user/profile', { headers: getAuthHeaders() })
  return data
}

export async function updateProfile(payload: {
  firstName: string
  lastName: string
  phone?: string | null
  avatar?: string | null
}) {
  const { data } = await api.patch('/user/profile', payload, { headers: getAuthHeaders() })
  return data
}

export async function getOrders() {
  const { data } = await api.get('/user/orders', { headers: getAuthHeaders() })
  return data
}

export async function getOrderById(id: string) {
  const { data } = await api.get(`/orders/${id}`, {
    headers: getAuthHeaders()
  })
  return data
}

export async function getWishlist() {
  const { data } = await api.get('/user/wishlist', { headers: getAuthHeaders() })
  return data
}

export async function addWishlistItem(productId: string) {
  const { data } = await api.post('/user/wishlist', { productId }, { headers: getAuthHeaders() })
  return data
}

export async function removeWishlistItem(productId: string) {
  const { data } = await api.delete(`/user/wishlist/${productId}`, { headers: getAuthHeaders() })
  return data
}

export async function getRepairs() {
  const { data } = await api.get('/user/repairs', { headers: getAuthHeaders() })
  return data
}

export async function createRepair(payload: any) {
  const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData
  const { data } = await api.post('/user/repairs', payload, {
    headers: {
      ...getAuthHeaders(),
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    },
  })
  return data
}

export async function getTradeIns() {
  const { data } = await api.get('/user/trade-ins', { headers: getAuthHeaders() })
  return data
}

export async function createTradeIn(payload: any) {
  const { data } = await api.post('/user/trade-ins', payload, { headers: getAuthHeaders() })
  return data
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  try {
    const { data, error } = await supabase
      .from('Product')
      .select(`
        id,
        slug,
        name,
        price,
        costPrice,
        condition,
        featured,
        newArrival,
        studentDeal,
        flashSale,
        status,
        description,
        brand:Brand ( name ),
        category:Category ( slug ),
        images:ProductImage ( imageUrl ),
        reviews:ProductReview ( rating )
      `)
      .eq('slug', slug)
      .maybeSingle()

    if (error) throw error
    if (!data) return undefined

    return mapProduct(data)
  } catch (error) {
    console.error(`Failed to fetch product ${slug} from Supabase:`, error)
    return undefined
  }
}

export async function getProductReviews(productId: string) {
  try {
    const { data } = await api.get(`/products/${productId}/reviews`)
    return data.data
  } catch (error) {
    return []
  }
}

export async function submitProductReview(productId: string, payload: any) {
  const { data } = await api.post(`/products/${productId}/reviews`, payload, {
    headers: getAuthHeaders()
  })
  return data
}

export async function subscribeBackInStock(productId: string, email: string) {
  const { data } = await api.post(`/products/${productId}/back-in-stock`, { email })
  return data
}

export async function getCategories() {
  try {
    const { data, error } = await supabase
      .from('Category')
      .select('id, name, slug, description')
      .eq('status', 'ACTIVE')
      .order('displayOrder', { ascending: true })

    if (error) throw error

    return data.map((c: any) => ({
      id: c.slug,
      label: c.name,
      blurb: c.description
    }))
  } catch (error) {
    console.error('Failed to fetch categories from Supabase:', error)
    return []
  }
}

export async function getBrands() {
  try {
    const { data, error } = await supabase
      .from('Brand')
      .select('name')
      .eq('status', 'ACTIVE')

    if (error) throw error

    return data.map((b: any) => b.name)
  } catch (error) {
    console.error('Failed to fetch brands from Supabase:', error)
    return []
  }
}

export async function getProductById(id: string): Promise<Product | undefined> {
  try {
    const { data, error } = await supabase
      .from('Product')
      .select(`
        id,
        slug,
        name,
        price,
        costPrice,
        condition,
        featured,
        newArrival,
        studentDeal,
        flashSale,
        status,
        description,
        brand:Brand ( name ),
        category:Category ( slug ),
        images:ProductImage ( imageUrl ),
        reviews:ProductReview ( rating )
      `)
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    if (!data) return undefined

    return mapProduct(data)
  } catch (error) {
    console.error(`Failed to fetch product ${id} from Supabase:`, error)
    return undefined
  }
}

export async function adminGet(path: string, params?: any) {
  const { data } = await api.get(path, { params, headers: getAuthHeaders() })
  return data
}

export async function adminPost(path: string, payload?: any, config?: any) {
  const { data } = await api.post(path, payload, {
    ...config,
    headers: { ...getAuthHeaders(), ...config?.headers },
  })
  return data
}

export async function adminPut(path: string, payload?: any) {
  const { data } = await api.put(path, payload, { headers: getAuthHeaders() })
  return data
}

export async function adminDelete(path: string) {
  const { data } = await api.delete(path, { headers: getAuthHeaders() })
  return data
}

export async function getAddresses() {
  const { data } = await api.get('/user/addresses', { headers: getAuthHeaders() })
  return data
}

export type DeliveryMethod = {
  id: string
  code: string
  name: string
  description?: string | null
  fee: number
  estimatedDelivery?: string | null
  displayOrder: number
}

export async function getDeliveryMethods(): Promise<DeliveryMethod[]> {
  const { data } = await api.get('/delivery-methods')
  return (data.data || []).map((method: any) => ({
    ...method,
    fee: Number(method.fee),
  }))
}

export type PaymentMethod = {
  id: string
  code: string
  name: string
  description?: string | null
  provider: string
  instructions?: string | null
  requiresOnlinePayment: boolean
  displayOrder: number
}

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  const { data } = await api.get('/payment-methods')
  return data.data || []
}

export async function createAddress(payload: any) {
  const { data } = await api.post('/user/addresses', payload, { headers: getAuthHeaders() })
  return data
}

export async function updateAddress(addressId: string, payload: any) {
  const { data } = await api.put(`/user/addresses/${addressId}`, payload, { headers: getAuthHeaders() })
  return data
}

export async function deleteAddress(addressId: string) {
  const { data } = await api.delete(`/user/addresses/${addressId}`, { headers: getAuthHeaders() })
  return data
}

export async function setDefaultAddress(addressId: string) {
  const { data } = await api.post(`/user/addresses/${addressId}/default`, {}, { headers: getAuthHeaders() })
  return data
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
    storage: p.storage || undefined,
    colors: parseList(p.colors, 'Standard'),
    specs: {
      processor: p.processor || undefined,
      ram: p.ram || undefined,
      storage: p.storage || undefined,
      display: p.display || undefined,
      camera: p.camera || undefined,
      battery: p.battery || undefined,
      warranty: p.warranty || undefined,
      conditionGrade: p.conditionGrade || undefined,
      includedAccessories: p.includedAccessories || undefined,
    },
    badge: p.featured ? 'Featured' : undefined,
    inStock: p.status === 'ACTIVE',
    highlights: [],
    description: p.description || '',
  }
}

function parseList(value: string | undefined | null, fallback: string): string[] {
  if (!value) return [fallback]
  const items = value.split(',').map((item) => item.trim()).filter(Boolean)
  return items.length > 0 ? items : [fallback]
}

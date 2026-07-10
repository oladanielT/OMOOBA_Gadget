'use client'

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product } from '@/lib/products'
import { getProductById, syncCart, getCart } from '@/lib/api'

export type CartItem = {
  productId: string
  quantity: number
  color: string
}

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  isOpen: boolean
  setOpen: (open: boolean) => void
  addItem: (productId: string, color: string, quantity?: number) => void
  removeItem: (productId: string, color: string) => void
  updateQuantity: (productId: string, color: string, quantity: number) => void
  clear: () => void
  detailed: { item: CartItem; product: Product }[]
}

const CartContext = createContext<CartContextValue | null>(null)

const STORAGE_KEY = 'omooba-cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function initCart() {
      try {
        const token = localStorage.getItem('token')
        if (token) {
          // Logged in user: load from backend
          const response = await getCart()
          if (response.success && response.data.items) {
            if (cancelled) return
            setItems(response.data.items.map((i: any) => ({
              productId: i.productId,
              quantity: i.quantity,
              color: 'Standard' // or whatever attribute
            })))
          }
        } else {
          const raw = localStorage.getItem(STORAGE_KEY)
          if (raw) setItems(JSON.parse(raw))
        }
      } catch {
        // fallback
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) setItems(JSON.parse(raw))
      }
      if (cancelled) return
      setHydrated(true)
    }

    initCart()

    const handleAuthStateChange = () => {
      initCart()
    }

    window.addEventListener('omooba-auth-changed', handleAuthStateChange)

    return () => {
      cancelled = true
      window.removeEventListener('omooba-auth-changed', handleAuthStateChange)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
      const token = localStorage.getItem('token')
      if (token) {
        // Sync with backend without blocking UI
        syncCart(items).catch((error) => {
          if (error.response?.status !== 401) console.error(error)
        })
      }
    } catch {
      // ignore
    }
  }, [items, hydrated])

  function addItem(productId: string, color: string, quantity = 1) {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.productId === productId && i.color === color,
      )
      if (existing) {
        return prev.map((i) =>
          i.productId === productId && i.color === color
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        )
      }
      return [...prev, { productId, color, quantity }]
    })
    setOpen(true)
  }

  function removeItem(productId: string, color: string) {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.color === color)),
    )
  }

  function updateQuantity(productId: string, color: string, quantity: number) {
    if (quantity <= 0) return removeItem(productId, color)
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.color === color
          ? { ...i, quantity }
          : i,
      ),
    )
  }

  function clear() {
    setItems([])
  }

  const [detailed, setDetailed] = useState<{ item: CartItem; product: Product }[]>([])

  useEffect(() => {
    async function loadDetailed() {
      const uniqueProductIds = Array.from(new Set(items.map(i => i.productId)))
      const promises = uniqueProductIds.map(id => getProductById(id))
      const productsData = (await Promise.all(promises)).filter(p => p !== undefined) as Product[]
      
      const newDetailed = items.map(item => {
        const product = productsData.find(p => p.id === item.productId)
        return product ? { item, product } : null
      }).filter((x): x is { item: CartItem; product: Product } => x !== null)
      
      setDetailed(newDetailed)
    }
    loadDetailed()
  }, [items])

  const count = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  )

  const subtotal = useMemo(
    () =>
      detailed.reduce(
        (sum, { item, product }) => sum + product.price * item.quantity,
        0,
      ),
    [detailed],
  )

  const value: CartContextValue = {
    items,
    count,
    subtotal,
    isOpen,
    setOpen,
    addItem,
    removeItem,
    updateQuantity,
    clear,
    detailed,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

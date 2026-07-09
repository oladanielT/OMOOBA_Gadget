'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getStoredAppUser } from '@/lib/auth'
import { formatNaira } from '@/lib/products'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useCart } from '@/components/cart/cart-provider'

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { addItem } = useCart()

  useEffect(() => {
    async function fetchWishlist() {
      try {
        const user = getStoredAppUser()
        if (!user) {
          setLoading(false)
          return
        }

        const { data: wishlistData, error } = await supabase
          .from('Wishlist')
          .select(`
            id,
            items:WishlistItem (
              id,
              product:Product (
                id,
                slug,
                name,
                price,
                images:ProductImage (
                  imageUrl
                )
              )
            )
          `)
          .eq('customerId', user.id)
          .maybeSingle()

        if (error) throw error

        setWishlist(wishlistData?.items || [])
      } catch (error) {
        console.error('Failed to load wishlist from Supabase', error)
      } finally {
        setLoading(false)
      }
    }
    fetchWishlist()
  }, [])

  if (loading) {
    return <div className="py-20 text-center">Loading saved items...</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Saved Items</h1>
      
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        {wishlist.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((item) => (
              <div key={item.id} className="group relative flex flex-col overflow-hidden rounded-xl border bg-card">
                <Link href={`/product/${item.product.slug}`} className="absolute inset-0 z-10" />
                <div className="aspect-square bg-muted p-6">
                  {/* Provide fallback for image if it doesn't exist */}
                  <img
                    src={item.product.images?.[0]?.imageUrl || '/placeholder.svg'}
                    alt={item.product.name}
                    className="size-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-medium line-clamp-1">{item.product.name}</h3>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="font-semibold">{formatNaira(Number(item.product.price))}</span>
                  </div>
                  <Button variant="outline" className="mt-4 relative z-20 w-full" onClick={() => addItem(item.product.id, 'Standard')}>
                    Move to Cart
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
            <p>Your wishlist is empty.</p>
          </div>
        )}
      </div>
    </div>
  )
}

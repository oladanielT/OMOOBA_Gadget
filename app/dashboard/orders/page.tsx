'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getStoredAppUser } from '@/lib/auth'
import { formatNaira } from '@/lib/products'

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrders() {
      try {
        const user = getStoredAppUser()
        if (!user) {
          setLoading(false)
          return
        }

        const { data, error } = await supabase
          .from('Order')
          .select(`
            id,
            orderNumber,
            createdAt,
            total,
            orderStatus,
            items:OrderItem (
              id,
              quantity,
              unitPrice,
              product:Product (
                id,
                name,
                images:ProductImage (
                  imageUrl
                )
              )
            )
          `)
          .eq('customerId', user.id)
          .order('createdAt', { ascending: false })

        if (error) throw error

        setOrders(data || [])
      } catch (error) {
        console.error('Failed to load orders from Supabase', error)
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [])

  if (loading) {
    return <div className="py-20 text-center">Loading orders...</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Order History</h1>
      
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        {orders.length > 0 ? (
          <div className="mt-4 flow-root">
            <ul className="-my-4 divide-y">
              {orders.map((order) => (
                <li key={order.id} className="py-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">Order #{order.orderNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <p className="font-medium tabular-nums">{formatNaira(Number(order.total))}</p>
                      <div className="flex items-center gap-2">
                        <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground mt-1">
                          {order.orderStatus}
                        </span>
                        {order.paymentStatus === 'PAID' && (
                          <div className="flex flex-col items-end gap-1 mt-1">
                            <a
                              href={`/dashboard/orders/${order.id}`}
                              className="inline-flex items-center text-xs font-medium text-primary hover:underline"
                            >
                              Track Order
                            </a>
                            <a
                              href={`/invoice/${order.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-xs font-medium text-muted-foreground hover:text-primary hover:underline"
                            >
                              Download Invoice
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {order.items.map((item: any) => (
                      <div key={item.id} className="flex items-center gap-3 rounded-lg border p-3">
                        {item.product.images && item.product.images.length > 0 && (
                          <div className="size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
                            <img src={item.product.images[0].imageUrl} alt={item.product.name} className="size-full object-contain" />
                          </div>
                        )}
                        <div className="flex-1 text-sm">
                          <p className="font-medium line-clamp-1">{item.product.name}</p>
                          <p className="text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
            <p>You haven't placed any orders yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}

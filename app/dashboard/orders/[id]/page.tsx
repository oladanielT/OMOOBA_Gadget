'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Check, Clock, Package, Truck, ArrowLeft, CreditCard } from 'lucide-react'
import { getOrderById } from '@/lib/api'
import { formatNaira } from '@/lib/products'

export default function OrderTrackingPage() {
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrder() {
      try {
        const id = params.id as string
        const response = await getOrderById(id)
        if (response.success) {
          setOrder(response.data)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    if (params.id) {
      fetchOrder()
    }
  }, [params.id])

  if (loading) return <div className="py-20 text-center">Loading tracking details...</div>
  if (!order) return <div className="py-20 text-center text-red-500">Order not found.</div>

  // Calculate timeline active states based on orderStatus and paymentStatus
  const isPlaced = true
  const isPaid = order.paymentStatus === 'PAID'
  const isProcessing = ['PROCESSING', 'SHIPPED', 'DELIVERED'].includes(order.orderStatus)
  const isPacked = ['SHIPPED', 'DELIVERED'].includes(order.orderStatus)
  const isShipped = ['SHIPPED', 'DELIVERED'].includes(order.orderStatus)
  const isDelivered = order.orderStatus === 'DELIVERED'

  const timeline = [
    { title: 'Order Placed', active: isPlaced, icon: Clock, date: new Date(order.createdAt).toLocaleDateString() },
    { title: 'Payment Confirmed', active: isPaid, icon: CreditCard, date: isPaid ? new Date(order.payments?.[0]?.paidAt || order.createdAt).toLocaleDateString() : 'Pending' },
    { title: 'Processing', active: isProcessing, icon: Package, date: isProcessing ? 'In Progress' : '' },
    { title: 'Packed', active: isPacked, icon: Package, date: isPacked ? 'Completed' : '' },
    { title: 'Shipped', active: isShipped, icon: Truck, date: isShipped ? (order.trackingNumber ? `Tracking: ${order.trackingNumber}` : 'Dispatched') : '' },
    { title: 'Delivered', active: isDelivered, icon: Check, date: isDelivered ? 'Delivered' : '' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/orders" className="rounded-full p-2 hover:bg-muted transition-colors">
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Track Order</h1>
          <p className="text-muted-foreground mt-1">Order #{order.orderNumber}</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold mb-8">Order Status</h2>
            
            <div className="relative border-l-2 border-muted ml-4 space-y-10">
              {timeline.map((step, index) => {
                const Icon = step.icon
                return (
                  <div key={index} className="relative flex items-start gap-6 pl-8">
                    {/* Circle Indicator */}
                    <div className={`absolute -left-[17px] top-0 flex h-8 w-8 items-center justify-center rounded-full border-4 border-card transition-colors ${
                      step.active ? 'bg-primary' : 'bg-muted'
                    }`}>
                      <Icon className={`h-4 w-4 ${step.active ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                    </div>
                    
                    <div>
                      <p className={`font-semibold ${step.active ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {step.title}
                      </p>
                      {step.date && (
                        <p className="text-sm text-muted-foreground mt-1">{step.date}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Order Details */}
        <div className="space-y-6">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Delivery Information</h2>
            <div className="space-y-4 text-sm text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">Method</p>
                <p className="mt-1">{order.deliveryMethod?.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="font-medium text-foreground">Address</p>
                <p className="mt-1 whitespace-pre-wrap">{order.deliveryAddress}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item: any) => (
                <div key={item.id} className="flex gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md border bg-muted">
                    {item.product.images?.[0] && (
                      <img src={item.product.images[0].imageUrl} alt={item.product.name} className="h-full w-full object-contain p-1" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-center text-sm">
                    <p className="font-medium line-clamp-1">{item.product.name}</p>
                    <p className="text-muted-foreground">Qty: {item.quantity}</p>
                    <p className="font-medium tabular-nums">{formatNaira(Number(item.subtotal))}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

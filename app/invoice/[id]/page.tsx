'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getOrderById } from '@/lib/api'
import { formatNaira } from '@/lib/products'
import { Button } from '@/components/ui/button'
import { Printer } from 'lucide-react'

export default function InvoicePage() {
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchOrder() {
      try {
        const id = params.id as string
        const response = await getOrderById(id)
        if (response.success) {
          setOrder(response.data)
        } else {
          setError(response.message || 'Order not found')
        }
      } catch (err: any) {
        setError('Failed to load invoice')
      } finally {
        setLoading(false)
      }
    }
    if (params.id) {
      fetchOrder()
    }
  }, [params.id])

  if (loading) return <div className="p-10 text-center">Loading invoice...</div>
  if (error || !order) return <div className="p-10 text-center text-red-500">{error || 'Order not found'}</div>

  return (
    <div className="min-h-screen bg-neutral-100 py-8 text-neutral-900 print:bg-white print:py-0">
      <div className="mx-auto max-w-3xl bg-white p-8 shadow-sm print:shadow-none sm:p-12">
        
        {/* Header & Print Button */}
        <div className="mb-8 flex items-start justify-between border-b pb-8 print:hidden">
          <div>
            <h1 className="text-2xl font-serif font-bold tracking-tight">Invoice</h1>
            <p className="text-sm text-muted-foreground mt-1">Order {order.orderNumber}</p>
          </div>
          <Button onClick={() => window.print()} variant="outline" className="gap-2">
            <Printer className="size-4" />
            Print / Save PDF
          </Button>
        </div>

        {/* Print Header */}
        <div className="mb-10 flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-serif font-bold text-primary">OMOOBA</h2>
            <p className="mt-1 text-sm text-neutral-500">Premium Gadgets, Delivered Royally</p>
            <p className="mt-4 text-sm text-neutral-500">
              123 Tech Avenue, Lagos, Nigeria<br />
              support@omooba.com<br />
              +234 800 000 0000
            </p>
          </div>
          <div className="text-right">
            <h2 className="text-3xl font-light text-neutral-300">INVOICE</h2>
            <p className="mt-4 font-medium text-neutral-900">{order.orderNumber}</p>
            <p className="mt-1 text-sm text-neutral-500">
              Date: {new Date(order.createdAt).toLocaleDateString()}
            </p>
            <p className="mt-1 text-sm font-medium">
              Status: <span className="text-green-600">{order.paymentStatus}</span>
            </p>
          </div>
        </div>

        {/* Billing / Shipping */}
        <div className="mb-10 grid grid-cols-2 gap-8">
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-400">Billed To</h3>
            <p className="text-sm text-neutral-700">
              {order.customer?.firstName} {order.customer?.lastName}<br />
              {order.customer?.email}<br />
              {order.customer?.phone}
            </p>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-400">Shipped To</h3>
            <p className="text-sm text-neutral-700 whitespace-pre-wrap">
              {order.deliveryAddress}
            </p>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full text-left text-sm text-neutral-700">
          <thead>
            <tr className="border-b-2 border-neutral-200">
              <th className="pb-3 font-semibold">Item</th>
              <th className="pb-3 text-center font-semibold">Qty</th>
              <th className="pb-3 text-right font-semibold">Price</th>
              <th className="pb-3 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {order.items.map((item: any) => (
              <tr key={item.id}>
                <td className="py-4">
                  <p className="font-medium text-neutral-900">{item.product?.name}</p>
                  {item.product?.sku && <p className="text-xs text-neutral-500">SKU: {item.product.sku}</p>}
                </td>
                <td className="py-4 text-center">{item.quantity}</td>
                <td className="py-4 text-right tabular-nums">{formatNaira(Number(item.unitPrice))}</td>
                <td className="py-4 text-right font-medium tabular-nums text-neutral-900">
                  {formatNaira(Number(item.subtotal))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="mt-8 flex justify-end">
          <div className="w-full max-w-sm space-y-3">
            <div className="flex justify-between text-sm text-neutral-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatNaira(Number(order.subtotal))}</span>
            </div>
            <div className="flex justify-between text-sm text-neutral-600">
              <span>Delivery</span>
              <span className="tabular-nums">{formatNaira(Number(order.deliveryFee))}</span>
            </div>
            <div className="flex justify-between text-sm text-neutral-600">
              <span>Tax (7.5%)</span>
              <span className="tabular-nums">{formatNaira(Number(order.tax))}</span>
            </div>
            <div className="flex justify-between border-t-2 border-neutral-900 pt-3 text-lg font-bold">
              <span>Total</span>
              <span className="tabular-nums">{formatNaira(Number(order.total))}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 border-t pt-8 text-center text-xs text-neutral-500">
          <p>Thank you for shopping with OMOOBA.</p>
          <p className="mt-1">This invoice serves as proof of purchase for warranty claims.</p>
        </div>
      </div>
    </div>
  )
}

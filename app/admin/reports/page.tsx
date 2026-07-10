'use client'

import { useEffect, useMemo, useState } from 'react'
import { Download, Loader2, Package, ReceiptText, Repeat, Wrench } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatNaira } from '@/lib/products'
import { getAdminReportsData } from '@/lib/admin-supabase'

function toCsv(rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) return ''

  const headers = Object.keys(rows[0])
  const escapeCell = (value: unknown) => {
    const text = value === null || value === undefined ? '' : String(value)
    return `"${text.replace(/"/g, '""')}"`
  }

  return [
    headers.join(','),
    ...rows.map((row) => headers.map((header) => escapeCell(row[header])).join(',')),
  ].join('\n')
}

function downloadCsv(filename: string, rows: Array<Record<string, unknown>>) {
  const csv = toCsv(rows)
  if (!csv) return

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function defaultDateFrom() {
  const date = new Date()
  date.setDate(1)
  return date.toISOString().split('T')[0]
}

function defaultDateTo() {
  return new Date().toISOString().split('T')[0]
}

export default function ReportsPage() {
  const [dateFrom, setDateFrom] = useState(defaultDateFrom)
  const [dateTo, setDateTo] = useState(defaultDateTo)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const fetchReports = async () => {
    setLoading(true)
    try {
      setData(await getAdminReportsData({ dateFrom, dateTo }))
    } catch (error) {
      console.error('Failed to fetch reports', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [])

  const summaryCards = useMemo(() => {
    if (!data) return []
    return [
      { title: 'Gross Revenue', value: formatNaira(data.summary.revenue), icon: ReceiptText },
      { title: 'Paid Revenue', value: formatNaira(data.summary.paidRevenue), icon: ReceiptText },
      { title: 'Orders', value: data.summary.orders, icon: Package },
      { title: 'Average Order', value: formatNaira(data.summary.averageOrderValue), icon: ReceiptText },
      { title: 'Inventory Value', value: formatNaira(data.summary.inventoryValue), icon: Package },
      { title: 'Low Stock Items', value: data.summary.lowStockCount, icon: Package },
      { title: 'Repairs', value: data.summary.repairs, icon: Wrench },
      { title: 'Trade-Ins', value: data.summary.tradeIns, icon: Repeat },
    ]
  }, [data])

  const exportOrders = () => {
    downloadCsv(`orders-report-${dateFrom}-to-${dateTo}.csv`, data.orders.map((order: any) => ({
      orderNumber: order.orderNumber,
      customer: order.customer,
      email: order.email,
      total: order.total,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      createdAt: new Date(order.createdAt).toLocaleString(),
    })))
  }

  const exportInventory = () => {
    downloadCsv(`inventory-report-${dateTo}.csv`, data.inventory.map((item: any) => ({
      sku: item.sku,
      product: item.name,
      status: item.status,
      quantity: item.quantity,
      minimumStock: item.minimumStock,
      maximumStock: item.maximumStock || '',
      warehouseLocation: item.warehouseLocation,
      value: item.value,
    })))
  }

  const exportTopProducts = () => {
    downloadCsv(`top-products-report-${dateFrom}-to-${dateTo}.csv`, data.topProducts.map((product: any) => ({
      sku: product.sku,
      product: product.name,
      units: product.units,
      revenue: product.revenue,
    })))
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground">Generate and export financial, inventory, and service reports.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="grid gap-2">
            <Label htmlFor="dateFrom">From</Label>
            <Input id="dateFrom" type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="dateTo">To</Label>
            <Input id="dateTo" type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
          </div>
          <Button type="button" onClick={fetchReports} disabled={loading}>
            {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
            Apply
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      ) : !data ? (
        <Card>
          <CardContent className="p-6 text-center text-muted-foreground">Unable to load reports.</CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {summaryCards.map((card) => (
              <Card key={card.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                  <card.icon className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tabular-nums">{card.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Order Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.orderStatus.length > 0 ? data.orderStatus.map((item: any) => (
                  <div key={item.status} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{item.status}</span>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                )) : <p className="text-sm text-muted-foreground">No orders in this period.</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.paymentStatus.length > 0 ? data.paymentStatus.map((item: any) => (
                  <div key={item.status} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{item.status}</span>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                )) : <p className="text-sm text-muted-foreground">No payments in this period.</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Service Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[...data.repairsByStatus, ...data.tradeInsByStatus.map((item: any) => ({ ...item, status: `TRADE_IN_${item.status}` }))].map((item: any) => (
                  <div key={item.status} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{item.status}</span>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Top Products</CardTitle>
                <Button variant="outline" size="sm" onClick={exportTopProducts} disabled={data.topProducts.length === 0}>
                  <Download className="mr-2 size-4" /> CSV
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b text-muted-foreground">
                      <tr>
                        <th className="h-10 font-medium">Product</th>
                        <th className="h-10 font-medium text-right">Units</th>
                        <th className="h-10 font-medium text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.topProducts.length > 0 ? data.topProducts.map((product: any) => (
                        <tr key={product.id} className="border-b">
                          <td className="py-3">
                            <p className="font-medium">{product.name}</p>
                            <p className="text-xs text-muted-foreground">{product.sku}</p>
                          </td>
                          <td className="py-3 text-right tabular-nums">{product.units}</td>
                          <td className="py-3 text-right tabular-nums">{formatNaira(product.revenue)}</td>
                        </tr>
                      )) : (
                        <tr><td colSpan={3} className="py-6 text-center text-muted-foreground">No product sales in this period.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Low Stock</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.lowStockItems.length > 0 ? data.lowStockItems.map((item: any) => (
                    <div key={item.id} className="flex justify-between rounded-md border p-3 text-sm">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.sku} · {item.warehouseLocation}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-destructive">{item.quantity} left</p>
                        <p className="text-xs text-muted-foreground">Min {item.minimumStock}</p>
                      </div>
                    </div>
                  )) : <p className="text-sm text-muted-foreground">No low stock items.</p>}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Orders Report</CardTitle>
              <Button variant="outline" size="sm" onClick={exportOrders} disabled={data.orders.length === 0}>
                <Download className="mr-2 size-4" /> Export Orders
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-muted/50 text-muted-foreground">
                    <tr>
                      <th className="h-10 px-4 font-medium">Order</th>
                      <th className="h-10 px-4 font-medium">Customer</th>
                      <th className="h-10 px-4 font-medium">Payment</th>
                      <th className="h-10 px-4 font-medium">Status</th>
                      <th className="h-10 px-4 font-medium text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.orders.length > 0 ? data.orders.slice(0, 10).map((order: any) => (
                      <tr key={order.id} className="border-b">
                        <td className="p-4">
                          <p className="font-medium">#{order.orderNumber}</p>
                          <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </td>
                        <td className="p-4">
                          <p>{order.customer}</p>
                          <p className="text-xs text-muted-foreground">{order.email}</p>
                        </td>
                        <td className="p-4">{order.paymentStatus}</td>
                        <td className="p-4">{order.orderStatus}</td>
                        <td className="p-4 text-right tabular-nums">{formatNaira(order.total)}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No orders in this period.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Inventory Valuation</CardTitle>
              <Button variant="outline" size="sm" onClick={exportInventory} disabled={data.inventory.length === 0}>
                <Download className="mr-2 size-4" /> Export Inventory
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-muted/50 text-muted-foreground">
                    <tr>
                      <th className="h-10 px-4 font-medium">Product</th>
                      <th className="h-10 px-4 font-medium text-right">Qty</th>
                      <th className="h-10 px-4 font-medium text-right">Min</th>
                      <th className="h-10 px-4 font-medium">Location</th>
                      <th className="h-10 px-4 font-medium text-right">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.inventory.slice(0, 10).map((item: any) => (
                      <tr key={item.id} className="border-b">
                        <td className="p-4">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.sku}</p>
                        </td>
                        <td className="p-4 text-right tabular-nums">{item.quantity}</td>
                        <td className="p-4 text-right tabular-nums">{item.minimumStock}</td>
                        <td className="p-4">{item.warehouseLocation}</td>
                        <td className="p-4 text-right tabular-nums">{formatNaira(item.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

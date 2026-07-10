'use client'

import { useEffect, useState } from 'react'
import { formatNaira } from '@/lib/products'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { 
  ArrowUpRight, ArrowDownRight, Package, Users, 
  ShoppingCart, Wrench, AlertTriangle
} from 'lucide-react'
import { getAdminDashboardData } from '@/lib/admin-supabase'

export default function AdminDashboardPage() {
  const [kpis, setKpis] = useState<any[]>([])
  const [lowStock, setLowStock] = useState<any[]>([])
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [revenueByMonth, setRevenueByMonth] = useState<any[]>([])
  const [repairQueue, setRepairQueue] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getAdminDashboardData()
        
        // Map icon components to the returned kpis based on title
        const formattedKpis = data.kpis.map((kpi: any) => {
          let icon = ShoppingCart
          if (kpi.title === 'Orders Today') icon = Package
          if (kpi.title === 'Active Customers') icon = Users
          if (kpi.title === 'Pending Repairs') icon = Wrench
          return { ...kpi, icon }
        })

        setKpis(formattedKpis)
        setLowStock(data.lowStock)
        setRecentOrders(data.recentOrders)
        setRevenueByMonth(data.revenueByMonth)
        setRepairQueue(data.repairQueue)
      } catch (error) {
        console.error('Failed to fetch dashboard data', error)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  if (loading) return <div className="p-8">Loading dashboard metrics...</div>
  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {kpi.title}
              </CardTitle>
              <kpi.icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">{kpi.value}</div>
              <p className={`text-xs flex items-center mt-1 ${kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {kpi.trend === 'up' ? <ArrowUpRight className="mr-1 size-3" /> : <ArrowDownRight className="mr-1 size-3" />}
                {kpi.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px] w-full">
              {revenueByMonth.some((month) => month.total > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueByMonth}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `₦${Number(value).toLocaleString()}`}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                      formatter={(value) => formatNaira(Number(value))}
                    />
                    <Bar dataKey="total" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-primary" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
                  No revenue data yet.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {recentOrders.length > 0 ? recentOrders.map((order) => (
                <div key={order.id} className="flex items-center">
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">Order #{order.orderNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.customerEmail} · {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="ml-auto font-medium tabular-nums">{formatNaira(order.total)}</div>
                </div>
              )) : (
                <p className="text-sm text-muted-foreground">No recent orders.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Low Stock Alerts */}
        <Card className="col-span-4 border-destructive/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="size-5" />
              Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lowStock.length > 0 ? lowStock.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-destructive">{item.quantity} left in stock</p>
                    <p className="text-xs text-muted-foreground">Min stock: {item.min}</p>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-muted-foreground">All inventory levels are good.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Repair Queue */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Repair Queue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {repairQueue.map((item) => (
                <div key={item.status} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className={`font-bold ${item.status === 'REPAIRING' ? 'text-amber-600' : item.status === 'COMPLETED' ? 'text-green-600' : ''}`}>
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

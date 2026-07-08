'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { formatNaira } from '@/lib/products'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  ArrowUpRight, ArrowDownRight, Package, Users, 
  ShoppingCart, Wrench, AlertTriangle
} from 'lucide-react'

export default function AdminDashboardPage() {
  const [kpis, setKpis] = useState<any[]>([])
  const [lowStock, setLowStock] = useState<any[]>([])
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/admin/dashboard')
        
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
        {/* Revenue Chart Placeholder */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="flex h-[300px] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
              Chart implementation goes here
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
                    <p className="text-sm text-muted-foreground">{order.customerEmail}</p>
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
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Incoming</span>
                <span className="font-bold">12</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Diagnosing</span>
                <span className="font-bold">8</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Repairing</span>
                <span className="font-bold text-amber-600">15</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Ready for Pickup</span>
                <span className="font-bold text-green-600">5</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

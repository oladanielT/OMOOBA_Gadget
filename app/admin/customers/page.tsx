'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Users, UserPlus, Star, GraduationCap, 
  Wrench, RefreshCw, UserMinus, HeadphonesIcon, 
  PhoneCall, Search, Filter
} from 'lucide-react'

const CRM_KPIS = [
  { title: "Total Customers", value: "12,450", icon: Users },
  { title: "New (This Month)", value: "342", icon: UserPlus },
  { title: "VIP Customers", value: "85", icon: Star, color: "text-yellow-500" },
  { title: "Students", value: "2,104", icon: GraduationCap },
  { title: "Repair Customers", value: "430", icon: Wrench },
  { title: "Trade-In Customers", value: "112", icon: RefreshCw },
  { title: "Inactive Customers", value: "3,200", icon: UserMinus },
  { title: "Open Support Tickets", value: "45", icon: HeadphonesIcon, color: "text-destructive" },
  { title: "Pending Follow-ups", value: "18", icon: PhoneCall, color: "text-amber-500" },
]

export default function CRMDashboardPage() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/admin/customers')
        setCustomers(data)
      } catch (error) {
        console.error('Failed to fetch customers', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCustomers()
  }, [])
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CRM Dashboard</h1>
          <p className="text-sm text-muted-foreground">Manage your customer relationships and lead pipelines.</p>
        </div>
        <Button>Add Customer</Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {CRM_KPIS.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium">
                {kpi.title}
              </CardTitle>
              <kpi.icon className={`size-4 ${kpi.color || 'text-muted-foreground'}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">{kpi.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Advanced Customer Table */}
      <Card>
        <CardHeader className="flex flex-col items-start justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
          <CardTitle>Customer Directory</CardTitle>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input type="search" placeholder="Search customers..." className="pl-8" />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="size-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Customer</th>
                  <th className="h-10 px-4 font-medium">Contact</th>
                  <th className="h-10 px-4 font-medium text-right">Orders</th>
                  <th className="h-10 px-4 font-medium text-right">Lifetime Spent</th>
                  <th className="h-10 px-4 font-medium">Tags</th>
                  <th className="h-10 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-muted-foreground">Loading customers...</td>
                  </tr>
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-muted-foreground">No customers found.</td>
                  </tr>
                ) : customers.map((customer) => (
                  <tr key={customer.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 font-medium">
                      <Link href={`/admin/customers/${customer.id}`} className="hover:underline">
                        {customer.name}
                      </Link>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span>{customer.email}</span>
                        <span className="text-xs text-muted-foreground">{customer.phone}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right tabular-nums">{customer.orders}</td>
                    <td className="p-4 text-right tabular-nums">₦{(customer.spent).toLocaleString()}</td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {customer.tags.map((tag: string) => (
                          <span key={tag} className="rounded-md border bg-muted/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/customers/${customer.id}`}>View 360°</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

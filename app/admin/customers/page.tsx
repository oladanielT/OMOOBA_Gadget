'use client'

import { useEffect, useState } from 'react'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Users, UserPlus, Star,
  Wrench, RefreshCw, UserMinus,
  ShoppingCart, Search, GraduationCap,
  HeadphonesIcon, PhoneCall
} from 'lucide-react'
import { getAdminCustomers } from '@/lib/admin-supabase'
import { formatNaira } from '@/lib/products'

export default function CRMDashboardPage() {
  const [customers, setCustomers] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [segmentFilter, setSegmentFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setCustomers(await getAdminCustomers())
      } catch (error) {
        console.error('Failed to fetch customers', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCustomers()
  }, [])

  const currentMonth = new Date()
  currentMonth.setDate(1)
  currentMonth.setHours(0, 0, 0, 0)

  const crmKpis = [
    { title: 'Total Customers', value: customers.length, icon: Users },
    { title: 'New This Month', value: customers.filter((customer) => new Date(customer.createdAt) >= currentMonth).length, icon: UserPlus },
    { title: 'VIP Customers', value: customers.filter((customer) => customer.tags.includes('vip')).length, icon: Star, color: 'text-yellow-500' },
    { title: 'Students', value: customers.filter((customer) => customer.student).length, icon: GraduationCap },
    { title: 'With Orders', value: customers.filter((customer) => customer.orders > 0).length, icon: ShoppingCart },
    { title: 'Repair Customers', value: customers.filter((customer) => customer.repairs > 0).length, icon: Wrench },
    { title: 'Trade-In Customers', value: customers.filter((customer) => customer.tradeIns > 0).length, icon: RefreshCw },
    { title: 'Inactive Customers', value: customers.filter((customer) => customer.status !== 'ACTIVE').length, icon: UserMinus, color: 'text-destructive' },
    { title: 'Open Support Tickets', value: customers.reduce((sum, customer) => sum + customer.openSupportTickets, 0), icon: HeadphonesIcon, color: 'text-destructive' },
    { title: 'Pending Follow-ups', value: customers.reduce((sum, customer) => sum + customer.pendingFollowUps, 0), icon: PhoneCall, color: 'text-amber-500' },
    { title: 'New Leads', value: customers.filter((customer) => customer.orders === 0).length, icon: UserPlus, color: 'text-amber-500' },
  ]

  const filteredCustomers = customers.filter((customer) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesSegment =
      segmentFilter === 'all' ||
      (segmentFilter === 'active' && customer.status === 'ACTIVE') ||
      (segmentFilter === 'inactive' && customer.status !== 'ACTIVE') ||
      (customer.tags || []).includes(segmentFilter)

    if (!matchesSegment) return false
    if (!query) return true

    return [
      customer.name,
      customer.email,
      customer.phone,
      ...(customer.tags || []),
    ].some((value) => String(value || '').toLowerCase().includes(query))
  })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CRM Dashboard</h1>
          <p className="text-sm text-muted-foreground">Manage your customer relationships and lead pipelines.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {crmKpis.map((kpi) => (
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
              <Input
                type="search"
                placeholder="Search customers..."
                className="pl-8"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <select
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={segmentFilter}
              onChange={(event) => setSegmentFilter(event.target.value)}
            >
              <option value="all">All segments</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="vip">VIP</option>
              <option value="student">Student</option>
              <option value="repair">Repair</option>
              <option value="trade-in">Trade-in</option>
              <option value="support">Support</option>
              <option value="follow-up">Follow-up</option>
              <option value="new lead">New lead</option>
            </select>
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
                ) : filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-muted-foreground">No customers match your search.</td>
                  </tr>
                ) : filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 font-medium">
                      <Link href={`/admin/customers/${customer.id}`} className="hover:underline">
                        {customer.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        Joined {new Date(customer.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span>{customer.email}</span>
                        <span className="text-xs text-muted-foreground">{customer.phone}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right tabular-nums">{customer.orders}</td>
                    <td className="p-4 text-right tabular-nums">{formatNaira(customer.spent)}</td>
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
                        <Link href={`/admin/customers/${customer.id}`}>View 360</Link>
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

'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { ArrowLeft, HeadphonesIcon, Mail, MessageCircle, Phone, PhoneCall, RefreshCw, ShoppingBag, Wrench } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatNaira } from '@/lib/products'
import { getAdminCustomerById } from '@/lib/admin-supabase'

export default function Customer360Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [activeTab, setActiveTab] = useState('overview')
  const [customer, setCustomer] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        setCustomer(await getAdminCustomerById(id))
      } catch (error) {
        console.error('Failed to fetch customer details', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCustomer()
  }, [id])

  if (loading) return <div className="p-8 text-muted-foreground">Loading customer profile...</div>
  if (!customer) return <div className="p-8 text-muted-foreground">Customer not found.</div>

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'orders', label: `Orders (${customer.orders.length})` },
    { id: 'repairs', label: `Repairs (${customer.repairs.length})` },
    { id: 'trade-in', label: `Trade-In (${customer.tradeIns.length})` },
    { id: 'student', label: `Student (${customer.studentProfile ? 1 : 0})` },
    { id: 'support', label: `Support (${customer.supportTickets.length})` },
    { id: 'follow-ups', label: `Follow-ups (${customer.followUps.length})` },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/customers">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customer 360 View</h1>
          <p className="text-sm text-muted-foreground">Live customer profile, orders, repairs, and trade-ins.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex size-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                {customer.name.charAt(0)}
              </div>
              <h2 className="mt-4 text-xl font-bold">{customer.name}</h2>
              <p className="text-xs text-muted-foreground">Joined {new Date(customer.registeredAt).toLocaleDateString()}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                {customer.tags.map((tag: string) => (
                  <span key={tag} className="rounded-md border bg-muted/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="size-4 text-muted-foreground" />
                <span>{customer.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="size-4 text-muted-foreground" />
                <span>{customer.phone}</span>
              </div>

              <div className="mt-6 flex gap-2">
                <Button className="flex-1" size="sm" asChild>
                  <a href={`mailto:${customer.email}`}>
                    <Mail className="mr-2 size-4" /> Email
                  </a>
                </Button>
                {customer.phone !== '-' && (
                  <Button variant="outline" className="flex-1" size="sm" asChild>
                    <a href={`https://wa.me/${customer.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">
                      <MessageCircle className="mr-2 size-4 text-green-600" /> WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6 md:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Lifetime Spent</p>
                <p className="mt-2 text-2xl font-bold">{formatNaira(customer.lifetimeSpend)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                <p className="mt-2 text-2xl font-bold">{customer.totalOrders}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Average Order</p>
                <p className="mt-2 text-2xl font-bold">{formatNaira(customer.averageOrder)}</p>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-wrap gap-2 border-b pb-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-b-2 border-primary text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Card className="min-h-[360px]">
            <CardHeader>
              <CardTitle>{tabs.find((tab) => tab.id === activeTab)?.label}</CardTitle>
            </CardHeader>
            <CardContent>
              {activeTab === 'overview' && (
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-md border p-4">
                    <ShoppingBag className="mb-3 size-5 text-muted-foreground" />
                    <p className="text-2xl font-bold">{customer.orders.length}</p>
                    <p className="text-sm text-muted-foreground">Orders</p>
                  </div>
                  <div className="rounded-md border p-4">
                    <Wrench className="mb-3 size-5 text-muted-foreground" />
                    <p className="text-2xl font-bold">{customer.repairs.length}</p>
                    <p className="text-sm text-muted-foreground">Repair tickets</p>
                  </div>
                  <div className="rounded-md border p-4">
                    <RefreshCw className="mb-3 size-5 text-muted-foreground" />
                    <p className="text-2xl font-bold">{customer.tradeIns.length}</p>
                    <p className="text-sm text-muted-foreground">Trade-ins</p>
                  </div>
                  <div className="rounded-md border p-4">
                    <HeadphonesIcon className="mb-3 size-5 text-muted-foreground" />
                    <p className="text-2xl font-bold">{customer.supportTickets.length}</p>
                    <p className="text-sm text-muted-foreground">Support tickets</p>
                  </div>
                  <div className="rounded-md border p-4">
                    <PhoneCall className="mb-3 size-5 text-muted-foreground" />
                    <p className="text-2xl font-bold">{customer.followUps.length}</p>
                    <p className="text-sm text-muted-foreground">Follow-ups</p>
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b bg-muted/50 text-muted-foreground">
                      <tr>
                        <th className="p-3 font-medium">Order #</th>
                        <th className="p-3 font-medium">Date</th>
                        <th className="p-3 font-medium">Payment</th>
                        <th className="p-3 font-medium">Status</th>
                        <th className="p-3 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customer.orders.length > 0 ? customer.orders.map((order: any) => (
                        <tr key={order.id} className="border-b">
                          <td className="p-3 font-medium">{order.orderNumber}</td>
                          <td className="p-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td className="p-3">{order.paymentStatus}</td>
                          <td className="p-3">{order.orderStatus}</td>
                          <td className="p-3 text-right">{formatNaira(order.total)}</td>
                        </tr>
                      )) : (
                        <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No orders yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'repairs' && (
                <div className="space-y-3">
                  {customer.repairs.length > 0 ? customer.repairs.map((repair: any) => (
                    <div key={repair.id} className="flex items-center justify-between rounded-md border p-4 text-sm">
                      <div>
                        <p className="font-medium">#{repair.ticketNumber}</p>
                        <p className="text-muted-foreground">{repair.deviceBrand} {repair.deviceModel}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{repair.status}</p>
                        <p className="text-muted-foreground">{repair.estimatedCost ? formatNaira(repair.estimatedCost) : 'No estimate'}</p>
                      </div>
                    </div>
                  )) : <p className="text-sm text-muted-foreground">No repair tickets.</p>}
                </div>
              )}

              {activeTab === 'trade-in' && (
                <div className="space-y-3">
                  {customer.tradeIns.length > 0 ? customer.tradeIns.map((tradeIn: any) => (
                    <div key={tradeIn.id} className="flex items-center justify-between rounded-md border p-4 text-sm">
                      <div>
                        <p className="font-medium">{tradeIn.deviceName}</p>
                        <p className="text-muted-foreground">{tradeIn.condition}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{tradeIn.status}</p>
                        <p className="text-muted-foreground">{tradeIn.estimatedValue ? formatNaira(tradeIn.estimatedValue) : 'Pending offer'}</p>
                      </div>
                    </div>
                  )) : <p className="text-sm text-muted-foreground">No trade-in requests.</p>}
                </div>
              )}

              {activeTab === 'student' && (
                customer.studentProfile ? (
                  <div className="rounded-md border p-4 text-sm">
                    <p className="font-medium">{customer.studentProfile.institutionName || 'Institution not provided'}</p>
                    <p className="text-muted-foreground">Student ID: {customer.studentProfile.studentId || '-'}</p>
                    <p className="text-muted-foreground">Status: {customer.studentProfile.verificationStatus}</p>
                    {customer.studentProfile.expiresAt && (
                      <p className="text-muted-foreground">Expires {new Date(customer.studentProfile.expiresAt).toLocaleDateString()}</p>
                    )}
                  </div>
                ) : <p className="text-sm text-muted-foreground">No student profile.</p>
              )}

              {activeTab === 'support' && (
                <div className="space-y-3">
                  {customer.supportTickets.length > 0 ? customer.supportTickets.map((ticket: any) => (
                    <div key={ticket.id} className="flex items-center justify-between rounded-md border p-4 text-sm">
                      <div>
                        <p className="font-medium">#{ticket.ticketNumber}</p>
                        <p className="text-muted-foreground">{ticket.subject}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{ticket.status}</p>
                        <p className="text-muted-foreground">{ticket.priority} · {ticket.category}</p>
                      </div>
                    </div>
                  )) : <p className="text-sm text-muted-foreground">No support tickets.</p>}
                </div>
              )}

              {activeTab === 'follow-ups' && (
                <div className="space-y-3">
                  {customer.followUps.length > 0 ? customer.followUps.map((followUp: any) => (
                    <div key={followUp.id} className="flex items-center justify-between rounded-md border p-4 text-sm">
                      <div>
                        <p className="font-medium">{followUp.title}</p>
                        <p className="text-muted-foreground">{followUp.note || 'No note'}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{followUp.status}</p>
                        <p className="text-muted-foreground">
                          {followUp.dueAt ? new Date(followUp.dueAt).toLocaleDateString() : 'No due date'}
                        </p>
                      </div>
                    </div>
                  )) : <p className="text-sm text-muted-foreground">No follow-ups.</p>}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

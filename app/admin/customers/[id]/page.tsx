'use client'

import { useState, use } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  ArrowLeft, Mail, MessageCircle, Phone, 
  ShoppingBag, Wrench, RefreshCw, HeadphonesIcon, 
  Clock, Tag, Edit, Plus
} from 'lucide-react'
import Link from 'next/link'

// This would normally be fetched from the database
const CUSTOMER_DATA = {
  id: '1',
  name: 'Adebayo Johnson',
  email: 'adebayo.j@example.com',
  phone: '08012345678',
  address: '15 Admiralty Way, Lekki Phase 1, Lagos',
  registeredAt: '2025-11-15T10:00:00Z',
  totalOrders: 12,
  lifetimeSpend: 4500000,
  averageOrder: 375000,
  level: 'Platinum',
  tags: ['VIP', 'Repair Customer', 'High Spend'],
}

export default function Customer360Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [activeTab, setActiveTab] = useState('overview')

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'orders', label: 'Orders (12)' },
    { id: 'repairs', label: 'Repairs (2)' },
    { id: 'trade-in', label: 'Trade-In (1)' },
    { id: 'support', label: 'Support Tickets (0)' },
    { id: 'timeline', label: 'Activity Timeline' },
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
          <h1 className="text-2xl font-bold tracking-tight">Customer 360° View</h1>
          <p className="text-sm text-muted-foreground">Manage everything related to this customer.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="md:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className="flex size-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
                {CUSTOMER_DATA.name.charAt(0)}
              </div>
              <h2 className="mt-4 text-xl font-bold">{CUSTOMER_DATA.name}</h2>
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                {CUSTOMER_DATA.tags.map(tag => (
                  <span key={tag} className="rounded-md border bg-muted/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="size-4 text-muted-foreground" />
                <span>{CUSTOMER_DATA.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="size-4 text-muted-foreground" />
                <span>{CUSTOMER_DATA.phone}</span>
              </div>
              
              <div className="mt-6 flex gap-2">
                <Button className="flex-1" size="sm">
                  <Mail className="mr-2 size-4" /> Email
                </Button>
                <Button variant="outline" className="flex-1" size="sm">
                  <MessageCircle className="mr-2 size-4 text-green-600" /> WhatsApp
                </Button>
              </div>
            </div>
            
            <div className="mt-8 border-t pt-6">
              <h3 className="font-semibold">Internal Notes</h3>
              <div className="mt-4 rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground">
                <p>Prefers Samsung devices. Looking to upgrade to S24 Ultra next month. Send promotional email when in stock.</p>
                <p className="mt-2 text-xs font-medium text-foreground">- Added by Admin (June 10)</p>
              </div>
              <Button variant="outline" size="sm" className="mt-3 w-full">
                <Plus className="mr-2 size-4" /> Add Note
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Area */}
        <div className="md:col-span-2 space-y-6">
          {/* Top Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Lifetime Spent</p>
                <p className="mt-2 text-2xl font-bold">₦{(CUSTOMER_DATA.lifetimeSpend).toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                <p className="mt-2 text-2xl font-bold">{CUSTOMER_DATA.totalOrders}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Average Order</p>
                <p className="mt-2 text-2xl font-bold">₦{(CUSTOMER_DATA.averageOrder).toLocaleString()}</p>
              </CardContent>
            </Card>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b pb-2">
            {TABS.map((tab) => (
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

          {/* Dynamic Tab Content (Simplified for preview) */}
          <Card className="min-h-[400px]">
            <CardHeader>
              <CardTitle>
                {TABS.find(t => t.id === activeTab)?.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="mb-4 font-semibold flex items-center gap-2">
                      <ShoppingBag className="size-4" /> Recent Orders
                    </h4>
                    <div className="rounded-md border">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 text-muted-foreground">
                          <tr>
                            <th className="p-3 font-medium">Order #</th>
                            <th className="p-3 font-medium">Date</th>
                            <th className="p-3 font-medium">Amount</th>
                            <th className="p-3 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-t">
                            <td className="p-3 font-medium">ORD-4921</td>
                            <td className="p-3">Oct 12, 2025</td>
                            <td className="p-3">₦1,250,000</td>
                            <td className="p-3"><span className="text-green-600">Delivered</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="mb-4 font-semibold flex items-center gap-2">
                      <Clock className="size-4" /> Recent Activity
                    </h4>
                    <div className="space-y-4 pl-4 border-l-2 border-muted ml-2">
                      <div className="relative">
                        <span className="absolute -left-[21px] top-1 flex size-2.5 rounded-full bg-primary ring-4 ring-background" />
                        <p className="text-sm font-medium">Added iPhone 15 Pro Max to Cart</p>
                        <p className="text-xs text-muted-foreground">Today, 2:45 PM</p>
                      </div>
                      <div className="relative">
                        <span className="absolute -left-[21px] top-1 flex size-2.5 rounded-full bg-muted ring-4 ring-background" />
                        <p className="text-sm font-medium">Sent WhatsApp message</p>
                        <p className="text-xs text-muted-foreground">Yesterday, 10:30 AM</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {activeTab !== 'overview' && (
                <div className="flex h-[300px] flex-col items-center justify-center text-muted-foreground">
                  <p>Detailed {activeTab} view goes here.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

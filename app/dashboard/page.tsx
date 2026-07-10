'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getStoredAppUser } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { formatNaira } from '@/lib/products'

export default function DashboardOverviewPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const user = getStoredAppUser()
        if (!user) {
          setLoading(false)
          return
        }

        // 1. Fetch Orders Count & Recent Activity
        const { data: orders, error: ordersError } = await supabase
          .from('Order')
          .select('id, orderNumber, createdAt, orderStatus, total')
          .eq('customerId', user.id)

        if (ordersError) throw ordersError

        // 2. Fetch Repairs Count
        const { count: repairsCount, error: repairsError } = await supabase
          .from('RepairRequest')
          .select('*', { count: 'exact', head: true })
          .eq('customerId', user.id)

        if (repairsError) throw repairsError

        // 3. Fetch Wishlist Count
        const { data: wishlist, error: wishlistError } = await supabase
          .from('Wishlist')
          .select('id')
          .eq('customerId', user.id)
          .maybeSingle()

        if (wishlistError) throw wishlistError

        let wishlistCount = 0
        if (wishlist) {
          const { count } = await supabase
            .from('WishlistItem')
            .select('*', { count: 'exact', head: true })
            .eq('wishlistId', wishlist.id)
          wishlistCount = count || 0
        }

        // Map recent activity from orders
        const recentActivity = (orders || []).slice(0, 5).map((order: any) => ({
          id: order.id,
          title: `Placed Order #${order.orderNumber}`,
          date: order.createdAt,
          status: order.orderStatus,
          total: Number(order.total)
        }))

        setData({
          ordersCount: orders?.length || 0,
          repairsCount: repairsCount || 0,
          wishlistCount,
          recentActivity
        })
      } catch (error) {
        console.error('Failed to load dashboard data from Supabase', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return <div className="py-20 text-center">Loading dashboard...</div>
  }

  if (!data) {
    return <div className="py-20 text-center">Failed to load dashboard. Please try again.</div>
  }

  const currentUser = getStoredAppUser()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep track of your orders, repairs, and saved items.
          </p>
        </div>
        <Button variant="outline" render={<Link href="/dashboard/settings" />}>
          Account settings
        </Button>
      </div>

      {currentUser && !currentUser.emailVerified && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          Your email is not verified yet. Open account settings to resend the verification email.
        </div>
      )}
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Quick Stats */}
        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
          <p className="mt-2 text-3xl font-semibold">{data.ordersCount}</p>
        </div>
        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Active Repairs</p>
          <p className="mt-2 text-3xl font-semibold">{data.repairsCount}</p>
        </div>
        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Saved Items</p>
          <p className="mt-2 text-3xl font-semibold">{data.wishlistCount}</p>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Recent Activity</h2>
        {data.recentActivity && data.recentActivity.length > 0 ? (
          <div className="mt-4 flow-root">
            <ul className="-my-4 divide-y">
              {data.recentActivity.map((activity: any) => (
                <li key={activity.id} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-medium">{activity.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(activity.date).toLocaleDateString()} &middot; {activity.status}
                    </p>
                  </div>
                  <div className="font-medium tabular-nums">
                    {formatNaira(activity.total)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
            <p>No recent activity.</p>
          </div>
        )}
      </div>
    </div>
  )
}

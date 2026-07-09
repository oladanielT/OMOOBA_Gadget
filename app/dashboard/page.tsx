'use client'

import { useEffect, useState } from 'react'
import { getDashboardData } from '@/lib/api'
import { formatNaira } from '@/lib/products'

export default function DashboardOverviewPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await getDashboardData()
        if (response.success) {
          setData(response.data)
        }
      } catch (error) {
        console.error('Failed to load dashboard data', error)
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

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Overview</h1>
      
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

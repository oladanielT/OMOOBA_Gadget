'use client'

import { useEffect, useState } from 'react'
import { getRepairs } from '@/lib/api'

export default function RepairsPage() {
  const [repairs, setRepairs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadRepairs() {
      try {
        const response = await getRepairs()
        if (response.success) setRepairs(response.data)
      } catch (error) {
        console.error('Failed to load repairs', error)
      } finally {
        setLoading(false)
      }
    }
    loadRepairs()
  }, [])

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Repair Status</h1>

      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        {loading ? (
          <div className="py-10 text-center text-muted-foreground">Loading repairs...</div>
        ) : repairs.length > 0 ? (
          <div className="divide-y">
            {repairs.map((repair) => (
              <div key={repair.id} className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{repair.ticketNumber}</p>
                  <p className="text-sm text-muted-foreground">
                    {repair.deviceBrand} {repair.deviceModel}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{repair.problemDescription}</p>
                </div>
                <span className="w-fit rounded-full bg-muted px-2.5 py-1 text-sm font-medium">
                  {repair.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
            <p>You have no active repair requests.</p>
            <p className="mt-2 text-sm">Use the repair request page to submit a device for service.</p>
          </div>
        )}
      </div>
    </div>
  )
}

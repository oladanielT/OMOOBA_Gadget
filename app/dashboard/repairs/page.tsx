'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getStoredAppUser } from '@/lib/auth'

export default function RepairsPage() {
  const [repairs, setRepairs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadRepairs() {
      try {
        const user = getStoredAppUser()
        if (!user) {
          setLoading(false)
          return
        }

        const { data, error } = await supabase
          .from('RepairRequest')
          .select('id, ticketNumber, deviceBrand, deviceModel, problemDescription, status')
          .eq('customerId', user.id)
          .order('createdAt', { ascending: false })

        if (error) throw error
        setRepairs(data || [])
      } catch (error) {
        console.error('Failed to load repairs from Supabase', error)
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

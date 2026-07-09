'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createTradeIn } from '@/lib/api'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function TradeInRequestPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ deviceName: '', condition: 'GOOD' })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      if (!localStorage.getItem('token')) {
        router.push('/login')
        return
      }
      await createTradeIn(form)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-12">
        <form onSubmit={submit} className="mx-auto max-w-xl space-y-6 rounded-lg border bg-card p-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight">Trade In Your Device</h1>
            <p className="mt-2 text-sm text-muted-foreground">Send your device details to the OMOOBA team for valuation.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="deviceName">Device name</Label>
            <Input id="deviceName" required value={form.deviceName} onChange={(e) => setForm({ ...form, deviceName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="condition">Condition</Label>
            <select
              id="condition"
              className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
            >
              <option value="LIKE_NEW">Like new</option>
              <option value="GOOD">Good</option>
              <option value="FAIR">Fair</option>
              <option value="DAMAGED">Damaged</option>
            </select>
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Submitting...' : 'Submit trade-in request'}
          </Button>
        </form>
      </main>
      <SiteFooter />
    </div>
  )
}

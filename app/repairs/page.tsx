'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createRepair } from '@/lib/api'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export default function RepairsRequestPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    deviceBrand: '',
    deviceModel: '',
    problemDescription: '',
    preferredDate: '',
    preferredTime: '',
  })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      if (!localStorage.getItem('token')) {
        router.push('/login')
        return
      }
      await createRepair(form)
      router.push('/dashboard/repairs')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-12">
        <form onSubmit={submit} className="mx-auto max-w-2xl space-y-6 rounded-lg border bg-card p-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight">Repair Request</h1>
            <p className="mt-2 text-sm text-muted-foreground">Submit your device details and our service team will update your ticket from the admin desk.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deviceBrand">Brand</Label>
              <Input id="deviceBrand" required value={form.deviceBrand} onChange={(e) => setForm({ ...form, deviceBrand: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deviceModel">Model</Label>
              <Input id="deviceModel" required value={form.deviceModel} onChange={(e) => setForm({ ...form, deviceModel: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="problemDescription">Problem description</Label>
            <Textarea id="problemDescription" required rows={5} value={form.problemDescription} onChange={(e) => setForm({ ...form, problemDescription: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="preferredDate">Preferred date</Label>
              <Input id="preferredDate" type="date" value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="preferredTime">Preferred time</Label>
              <Input id="preferredTime" value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })} />
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Submitting...' : 'Submit repair request'}
          </Button>
        </form>
      </main>
      <SiteFooter />
    </div>
  )
}

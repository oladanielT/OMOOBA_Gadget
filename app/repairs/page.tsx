'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Camera, CalendarDays, Smartphone, Wrench } from 'lucide-react'
import { createRepair } from '@/lib/api'
import { clearSupabaseSession, ensureSupabaseSession } from '@/lib/auth'
import { formatNaira } from '@/lib/products'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'

const DEVICE_TYPES = ['Phone', 'Laptop', 'Tablet', 'Smartwatch', 'Audio device', 'Accessory']

const ISSUE_OPTIONS = [
  { value: 'SCREEN', label: 'Screen / display', min: 25000, max: 180000 },
  { value: 'BATTERY', label: 'Battery / charging', min: 12000, max: 95000 },
  { value: 'CAMERA', label: 'Camera', min: 18000, max: 140000 },
  { value: 'BOARD', label: 'Board / power issue', min: 35000, max: 250000 },
  { value: 'SOFTWARE', label: 'Software / setup', min: 5000, max: 35000 },
  { value: 'ACCESSORY', label: 'Accessory / audio', min: 8000, max: 70000 },
]

export default function RepairsRequestPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [photos, setPhotos] = useState<File[]>([])
  const [form, setForm] = useState({
    deviceType: 'Phone',
    deviceBrand: '',
    deviceModel: '',
    issueCategory: 'SCREEN',
    serviceMode: 'DROP_OFF',
    preferredDate: '',
    preferredTime: '',
    problemDescription: '',
  })

  const selectedIssue = useMemo(
    () => ISSUE_OPTIONS.find((issue) => issue.value === form.issueCategory) || ISSUE_OPTIONS[0],
    [form.issueCategory],
  )

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const authState = await ensureSupabaseSession()

      if (!authState) {
        toast.error('Please sign in to submit a repair booking.')
        router.push('/login')
        return
      }

      const payload = new FormData()
      Object.entries(form).forEach(([key, value]) => payload.append(key, value))
      payload.append('estimatedPriceMin', String(selectedIssue.min))
      payload.append('estimatedPriceMax', String(selectedIssue.max))
      photos.forEach((photo) => payload.append('photos', photo))

      await createRepair(payload)
      toast.success('Repair booking submitted successfully.')
      router.push('/dashboard/repairs')
    } catch (error: any) {
      const status = error.response?.status

      if (status === 401) {
        await clearSupabaseSession()
        toast.error('Your session needs to be refreshed. Please sign in again.')
        router.push('/login')
        return
      }

      toast.error(error.response?.data?.message || error.message || 'Failed to submit repair booking.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1 px-4 py-10">
        <form onSubmit={submit} className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_22rem]">
          <section className="space-y-6 rounded-lg border bg-card p-5 sm:p-6">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium uppercase tracking-wide text-primary">
                <Wrench className="size-4" />
                Repair booking
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight">
                Book a device repair
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Choose your device, issue, service mode, appointment slot, and upload photos so the technician can review the problem before you arrive.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="deviceType">Device type</Label>
                <select
                  id="deviceType"
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                  value={form.deviceType}
                  onChange={(e) => setForm({ ...form, deviceType: e.target.value })}
                >
                  {DEVICE_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="issueCategory">Issue category</Label>
                <select
                  id="issueCategory"
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                  value={form.issueCategory}
                  onChange={(e) => setForm({ ...form, issueCategory: e.target.value })}
                >
                  {ISSUE_OPTIONS.map((issue) => (
                    <option key={issue.value} value={issue.value}>{issue.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="deviceBrand">Brand</Label>
                <Input id="deviceBrand" required value={form.deviceBrand} onChange={(e) => setForm({ ...form, deviceBrand: e.target.value })} placeholder="Apple, Samsung, Dell..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deviceModel">Model</Label>
                <Input id="deviceModel" required value={form.deviceModel} onChange={(e) => setForm({ ...form, deviceModel: e.target.value })} placeholder="iPhone 15 Pro Max" />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Service mode</Label>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { value: 'DROP_OFF', label: 'Drop off at store', detail: 'Bring your device to OMOOBA for inspection.' },
                  { value: 'PICKUP', label: 'Pickup request', detail: 'We will contact you to confirm pickup availability.' },
                ].map((mode) => (
                  <label key={mode.value} className={`cursor-pointer rounded-lg border p-4 transition-colors ${form.serviceMode === mode.value ? 'border-primary bg-primary/10' : 'hover:bg-muted/50'}`}>
                    <input
                      type="radio"
                      name="serviceMode"
                      value={mode.value}
                      checked={form.serviceMode === mode.value}
                      onChange={(e) => setForm({ ...form, serviceMode: e.target.value })}
                      className="sr-only"
                    />
                    <span className="block text-sm font-medium">{mode.label}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{mode.detail}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="preferredDate">Appointment date</Label>
                <Input id="preferredDate" type="date" required value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preferredTime">Appointment slot</Label>
                <select
                  id="preferredTime"
                  required
                  className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
                  value={form.preferredTime}
                  onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                >
                  <option value="">Select a slot</option>
                  <option value="09:00 - 11:00">09:00 - 11:00</option>
                  <option value="11:00 - 13:00">11:00 - 13:00</option>
                  <option value="13:00 - 15:00">13:00 - 15:00</option>
                  <option value="15:00 - 17:00">15:00 - 17:00</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="problemDescription">Describe the issue</Label>
              <Textarea id="problemDescription" required rows={5} value={form.problemDescription} onChange={(e) => setForm({ ...form, problemDescription: e.target.value })} placeholder="Tell us what happened, when it started, and any error messages or symptoms." />
            </div>

            <div className="space-y-2">
              <Label htmlFor="photos">Upload photos</Label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center transition-colors hover:bg-muted/40">
                <Camera className="mb-2 size-7 text-muted-foreground" />
                <span className="text-sm font-medium">Add up to 5 photos</span>
                <span className="mt-1 text-xs text-muted-foreground">JPG, PNG, or WEBP. Max 5MB each.</span>
                <input
                  id="photos"
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => setPhotos(Array.from(e.target.files || []).slice(0, 5))}
                />
              </label>
              {photos.length > 0 && (
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  {photos.map((photo) => (
                    <span key={`${photo.name}-${photo.size}`} className="rounded-full bg-muted px-2.5 py-1">
                      {photo.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          <aside className="h-fit rounded-lg border bg-card p-5 lg:sticky lg:top-24">
            <div className="flex items-center gap-2">
              <Smartphone className="size-5 text-primary" />
              <h2 className="font-serif text-xl font-semibold">Booking summary</h2>
            </div>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-muted-foreground">Estimated price range</dt>
                <dd className="mt-1 font-semibold">
                  {formatNaira(selectedIssue.min)} - {formatNaira(selectedIssue.max)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Issue</dt>
                <dd className="mt-1 font-medium">{selectedIssue.label}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Service mode</dt>
                <dd className="mt-1 font-medium">{form.serviceMode === 'PICKUP' ? 'Pickup request' : 'Drop off at store'}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Appointment</dt>
                <dd className="mt-1 flex items-center gap-2 font-medium">
                  <CalendarDays className="size-4 text-primary" />
                  {form.preferredDate || 'Choose date'} {form.preferredTime && `- ${form.preferredTime}`}
                </dd>
              </div>
            </dl>
            <p className="mt-5 rounded-lg bg-muted p-3 text-xs leading-5 text-muted-foreground">
              Final cost is confirmed after diagnosis. The range helps you decide before submitting.
            </p>
            <Button type="submit" disabled={loading} className="mt-5 w-full">
              {loading ? 'Submitting...' : 'Submit booking'}
            </Button>
          </aside>
        </form>
      </main>
      <SiteFooter />
    </div>
  )
}

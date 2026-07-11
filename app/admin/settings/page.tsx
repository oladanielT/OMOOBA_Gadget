'use client'

import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import { formatNaira } from '@/lib/products'
import {
  createAdminDeliveryMethod,
  deleteAdminDeliveryMethod,
  getAdminDeliveryMethods,
  updateAdminDeliveryMethod,
  type AdminDeliveryMethod,
  type AdminDeliveryMethodInput,
} from '@/lib/admin-supabase'

const EMPTY_FORM: AdminDeliveryMethodInput = {
  code: '',
  name: '',
  description: '',
  fee: 0,
  estimatedDelivery: '',
  status: 'ACTIVE',
  displayOrder: 0,
}

export default function SettingsPage() {
  const [methods, setMethods] = useState<AdminDeliveryMethod[]>([])
  const [form, setForm] = useState<AdminDeliveryMethodInput>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function loadMethods() {
    try {
      setMethods(await getAdminDeliveryMethods())
    } catch (error: any) {
      toast.error(error.message || 'Failed to load delivery methods.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadMethods() }, [])

  function updateForm<K extends keyof AdminDeliveryMethodInput>(key: K, value: AdminDeliveryMethodInput[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function startEdit(method: AdminDeliveryMethod) {
    const { id, ...values } = method
    setEditingId(id)
    setForm(values)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    try {
      const payload: AdminDeliveryMethodInput = {
        ...form,
        code: form.code.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, ''),
        name: form.name.trim(),
        description: form.description?.trim() || null,
        estimatedDelivery: form.estimatedDelivery?.trim() || null,
        fee: Number(form.fee),
        displayOrder: Number(form.displayOrder),
      }

      if (editingId) {
        await updateAdminDeliveryMethod(editingId, payload)
        toast.success('Delivery method updated.')
      } else {
        await createAdminDeliveryMethod(payload)
        toast.success('Delivery method created.')
      }

      resetForm()
      await loadMethods()
    } catch (error: any) {
      toast.error(error.message || 'Failed to save delivery method.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(method: AdminDeliveryMethod) {
    if (!window.confirm(`Delete ${method.name}? Existing orders will keep their delivery method code.`)) return
    try {
      await deleteAdminDeliveryMethod(method.id)
      toast.success('Delivery method deleted.')
      await loadMethods()
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete delivery method.')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
        <p className="text-sm text-muted-foreground">Manage the delivery options and fees shown during checkout.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Truck className="size-5" />Delivery methods</CardTitle>
          <CardDescription>Only active methods are available to customers. The backend uses the configured fee when creating an order.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" required value={form.name} onChange={(event) => updateForm('name', event.target.value)} placeholder="Home Delivery" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <Input id="code" required value={form.code} onChange={(event) => updateForm('code', event.target.value)} placeholder="HOME_DELIVERY" />
            </div>
            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={form.description || ''} onChange={(event) => updateForm('description', event.target.value)} placeholder="Standard doorstep delivery" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fee">Fee (NGN)</Label>
              <Input id="fee" required min="0" step="1" type="number" value={form.fee} onChange={(event) => updateForm('fee', Number(event.target.value))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimatedDelivery">Estimated delivery</Label>
              <Input id="estimatedDelivery" value={form.estimatedDelivery || ''} onChange={(event) => updateForm('estimatedDelivery', event.target.value)} placeholder="3-5 business days" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select id="status" className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm" value={form.status} onChange={(event) => updateForm('status', event.target.value as 'ACTIVE' | 'INACTIVE')}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="displayOrder">Display order</Label>
              <Input id="displayOrder" min="0" type="number" value={form.displayOrder} onChange={(event) => updateForm('displayOrder', Number(event.target.value))} />
            </div>
            <div className="flex gap-2 lg:col-span-2">
              <Button type="submit" disabled={saving}>{editingId ? <Pencil /> : <Plus />}{saving ? 'Saving...' : editingId ? 'Update method' : 'Add method'}</Button>
              {editingId && <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading delivery methods...</p>
        ) : methods.length === 0 ? (
          <p className="text-sm text-muted-foreground">No delivery methods have been configured.</p>
        ) : methods.map((method) => (
          <Card key={method.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>{method.name}</CardTitle>
                  <CardDescription>{method.code}</CardDescription>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${method.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'}`}>{method.status}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{method.description || 'No description provided.'}</p>
              {method.estimatedDelivery && <p className="text-xs text-muted-foreground">Estimate: {method.estimatedDelivery}</p>}
              <p className="text-lg font-semibold">{method.fee === 0 ? 'Free' : formatNaira(method.fee)}</p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => startEdit(method)}><Pencil />Edit</Button>
                <Button variant="destructive" onClick={() => remove(method)}><Trash2 />Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

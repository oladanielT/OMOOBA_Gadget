'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Search, Plus, Trash2, Loader2, Tag } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { formatNaira } from '@/lib/products'

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'PERCENTAGE',
    discountValue: '',
    minOrderValue: '',
    maxUsage: '',
    validFrom: new Date().toISOString().split('T')[0],
    validTo: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchCoupons()
  }, [])

  const fetchCoupons = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/coupons')
      setCoupons(data.data || [])
    } catch (error) {
      console.error('Failed to fetch coupons', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await axios.post('http://localhost:5000/api/admin/coupons', {
        ...formData,
        discountValue: Number(formData.discountValue),
        minOrderValue: formData.minOrderValue ? Number(formData.minOrderValue) : null,
        maxUsage: formData.maxUsage ? Number(formData.maxUsage) : null
      })
      setOpen(false)
      fetchCoupons()
    } catch (error) {
      console.error('Failed to create coupon', error)
      alert('Failed to create coupon')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coupon?')) return
    try {
      await axios.delete(`http://localhost:5000/api/admin/coupons/${id}`)
      fetchCoupons()
    } catch (error) {
      console.error('Failed to delete coupon', error)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Coupons & Discounts</h1>
          <p className="text-sm text-muted-foreground">Manage promo codes and discounts.</p>
        </div>
        <Dialog open={open} onOpenChange={(val) => {
          setOpen(val)
          if (!val) setFormData({
            code: '', discountType: 'PERCENTAGE', discountValue: '',
            minOrderValue: '', maxUsage: '',
            validFrom: new Date().toISOString().split('T')[0],
            validTo: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
          })
        }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 size-4" /> Add Coupon</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Coupon</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label>Coupon Code</Label>
                <Input required value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} placeholder="e.g. SUMMER20" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Discount Type</Label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                    value={formData.discountType}
                    onChange={e => setFormData({...formData, discountType: e.target.value})}
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount (₦)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Discount Value</Label>
                  <Input required type="number" value={formData.discountValue} onChange={e => setFormData({...formData, discountValue: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Min Order Value (Optional)</Label>
                  <Input type="number" value={formData.minOrderValue} onChange={e => setFormData({...formData, minOrderValue: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Max Usage Limit (Optional)</Label>
                  <Input type="number" value={formData.maxUsage} onChange={e => setFormData({...formData, maxUsage: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Valid From</Label>
                  <Input required type="date" value={formData.validFrom} onChange={e => setFormData({...formData, validFrom: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Valid To</Label>
                  <Input required type="date" value={formData.validTo} onChange={e => setFormData({...formData, validTo: e.target.value})} />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : 'Create Coupon'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="relative w-80">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search coupons..." className="pl-8" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Code</th>
                  <th className="h-10 px-4 font-medium">Discount</th>
                  <th className="h-10 px-4 font-medium">Status</th>
                  <th className="h-10 px-4 font-medium">Usage</th>
                  <th className="h-10 px-4 font-medium">Valid Until</th>
                  <th className="h-10 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">Loading coupons...</td></tr>
                ) : coupons.length === 0 ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">No coupons found.</td></tr>
                ) : coupons.map(coupon => {
                  const isActive = new Date(coupon.validTo) > new Date() && coupon.status === 'ACTIVE'
                  return (
                    <tr key={coupon.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4 font-bold flex items-center gap-2">
                        <Tag className="size-4 text-primary" /> {coupon.code}
                      </td>
                      <td className="p-4">
                        {coupon.discountType === 'PERCENTAGE' 
                          ? `${coupon.discountValue}% OFF` 
                          : `${formatNaira(coupon.discountValue)} OFF`}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {isActive ? 'Active' : 'Expired'}
                        </span>
                      </td>
                      <td className="p-4">
                        {coupon.usedCount} {coupon.maxUsage ? `/ ${coupon.maxUsage}` : ''}
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {new Date(coupon.validTo).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(coupon.id)}>
                          <Trash2 className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

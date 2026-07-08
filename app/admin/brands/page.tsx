'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Search, Plus, Edit, Trash2, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function BrandsPage() {
  const [brands, setBrands] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({ id: '', name: '', slug: '', status: 'ACTIVE' })

  useEffect(() => {
    fetchBrands()
  }, [])

  const fetchBrands = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/brands')
      setBrands(data.data || [])
    } catch (error) {
      console.error('Failed to fetch brands', error)
    } finally {
      setLoading(false)
    }
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value
    setFormData(prev => ({
      ...prev,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
    }))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (formData.id) {
        await axios.put(`http://localhost:5000/api/admin/brands/${formData.id}`, formData)
      } else {
        await axios.post('http://localhost:5000/api/admin/brands', formData)
      }
      setOpen(false)
      fetchBrands()
    } catch (error) {
      console.error('Failed to save brand', error)
      alert('Failed to save brand')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (brand: any) => {
    setFormData({ id: brand.id, name: brand.name, slug: brand.slug, status: brand.status })
    setOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this brand?')) return
    try {
      await axios.delete(`http://localhost:5000/api/admin/brands/${id}`)
      fetchBrands()
    } catch (error) {
      console.error('Failed to delete', error)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Brands</h1>
          <p className="text-sm text-muted-foreground">Manage product brands and manufacturers.</p>
        </div>
        <Dialog open={open} onOpenChange={(val) => {
          setOpen(val)
          if (!val) setFormData({ id: '', name: '', slug: '', status: 'ACTIVE' })
        }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 size-4" /> Add Brand</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{formData.id ? 'Edit Brand' : 'Add Brand'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label>Brand Name</Label>
                <Input required value={formData.name} onChange={handleNameChange} />
              </div>
              <div className="space-y-2">
                <Label>URL Slug</Label>
                <Input required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value})}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : 'Save Brand'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="relative w-80">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search brands..." className="pl-8" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Name</th>
                  <th className="h-10 px-4 font-medium">Slug</th>
                  <th className="h-10 px-4 font-medium">Status</th>
                  <th className="h-10 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} className="p-4 text-center text-muted-foreground">Loading brands...</td></tr>
                ) : brands.length === 0 ? (
                  <tr><td colSpan={4} className="p-4 text-center text-muted-foreground">No brands found.</td></tr>
                ) : brands.map(brand => (
                  <tr key={brand.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 font-medium">{brand.name}</td>
                    <td className="p-4 text-muted-foreground">{brand.slug}</td>
                    <td className="p-4">{brand.status}</td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(brand)}><Edit className="size-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(brand.id)}><Trash2 className="size-4" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

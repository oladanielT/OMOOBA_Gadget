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

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({ id: '', name: '', slug: '', status: 'ACTIVE' })

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/categories')
      setCategories(data.data || [])
    } catch (error) {
      console.error('Failed to fetch categories', error)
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
        await axios.put(`http://localhost:5000/api/admin/categories/${formData.id}`, formData)
      } else {
        await axios.post('http://localhost:5000/api/admin/categories', formData)
      }
      setOpen(false)
      fetchCategories()
    } catch (error) {
      console.error('Failed to save category', error)
      alert('Failed to save category')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (cat: any) => {
    setFormData({ id: cat.id, name: cat.name, slug: cat.slug, status: cat.status })
    setOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category?')) return
    try {
      await axios.delete(`http://localhost:5000/api/admin/categories/${id}`)
      fetchCategories()
    } catch (error) {
      console.error('Failed to delete', error)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground">Manage product categories and hierarchy.</p>
        </div>
        <Dialog open={open} onOpenChange={(val) => {
          setOpen(val)
          if (!val) setFormData({ id: '', name: '', slug: '', status: 'ACTIVE' })
        }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 size-4" /> Add Category</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{formData.id ? 'Edit Category' : 'Add Category'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label>Category Name</Label>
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
                {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : 'Save Category'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="relative w-80">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search categories..." className="pl-8" />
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
                  <tr><td colSpan={4} className="p-4 text-center text-muted-foreground">Loading categories...</td></tr>
                ) : categories.length === 0 ? (
                  <tr><td colSpan={4} className="p-4 text-center text-muted-foreground">No categories found.</td></tr>
                ) : categories.map(cat => (
                  <tr key={cat.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 font-medium">{cat.name}</td>
                    <td className="p-4 text-muted-foreground">{cat.slug}</td>
                    <td className="p-4">{cat.status}</td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)}><Edit className="size-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(cat.id)}><Trash2 className="size-4" /></Button>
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

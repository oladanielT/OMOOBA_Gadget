'use client'

import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { Award, Loader2, Plus, Search, Trash2, Eye, EyeOff } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  createAdminStudentDeal,
  deleteAdminStudentDeal,
  getAdminStudentDealProducts,
  getAdminStudentDeals,
  updateAdminProductStudentDeal,
  updateAdminStudentDealStatus,
} from '@/lib/admin-supabase'
import { formatNaira } from '@/lib/products'

const defaultForm = {
  title: '',
  slug: '',
  description: '',
  discountType: 'PERCENTAGE',
  discountValue: '',
  eligibility: 'VERIFIED_STUDENTS',
  productId: '',
  categoryId: '',
  validFrom: new Date().toISOString().split('T')[0],
  validTo: '',
  status: 'ACTIVE',
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function formatDiscount(deal: any) {
  if (deal.discountType === 'PERCENTAGE') return `${deal.discountValue}% off`
  if (deal.discountType === 'PRICE_OVERRIDE') return `Student price ${formatNaira(Number(deal.discountValue || 0))}`
  return `${formatNaira(Number(deal.discountValue || 0))} off`
}

function statusClass(status: string) {
  if (status === 'ACTIVE') return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
  if (status === 'PAUSED') return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
  return 'bg-muted text-muted-foreground'
}

export default function StudentDealsPage() {
  const [deals, setDeals] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [message, setMessage] = useState('')
  const [formData, setFormData] = useState(defaultForm)

  const categories = useMemo(() => {
    const byId = new Map<string, any>()
    for (const product of products) {
      if (product.category?.id) byId.set(product.category.id, product.category)
    }
    return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [products])

  const filteredProducts = products.filter((product) => {
    const haystack = `${product.name} ${product.sku} ${product.category?.name || ''}`.toLowerCase()
    return haystack.includes(searchTerm.toLowerCase())
  })

  const activeDeals = deals.filter((deal) => deal.status === 'ACTIVE').length
  const activeProducts = products.filter((product) => product.studentDeal).length

  useEffect(() => {
    fetchStudentDeals()
  }, [])

  async function fetchStudentDeals() {
    try {
      setLoading(true)
      const [dealRows, productRows] = await Promise.all([
        getAdminStudentDeals(),
        getAdminStudentDealProducts(),
      ])
      setDeals(dealRows)
      setProducts(productRows)
    } catch (error) {
      console.error('Failed to fetch student deals', error)
      setMessage('Could not load student deals from Supabase.')
    } finally {
      setLoading(false)
    }
  }

  function updateForm(key: keyof typeof defaultForm, value: string) {
    setFormData((current) => ({
      ...current,
      [key]: value,
      ...(key === 'title' && !current.slug ? { slug: slugify(value) } : {}),
    }))
  }

  async function handleCreateDeal(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      await createAdminStudentDeal({
        ...formData,
        slug: formData.slug || slugify(formData.title),
        productId: formData.productId || null,
        categoryId: formData.categoryId || null,
      })
      setOpen(false)
      setFormData(defaultForm)
      setMessage('Student deal created.')
      await fetchStudentDeals()
    } catch (error) {
      console.error('Failed to create student deal', error)
      setMessage('Failed to create student deal.')
    } finally {
      setSaving(false)
    }
  }

  async function handleStatusChange(id: string, status: string) {
    try {
      await updateAdminStudentDealStatus(id, status)
      await fetchStudentDeals()
    } catch (error) {
      console.error('Failed to update student deal', error)
      setMessage('Failed to update student deal.')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this student deal?')) return
    try {
      await deleteAdminStudentDeal(id)
      await fetchStudentDeals()
    } catch (error) {
      console.error('Failed to delete student deal', error)
      setMessage('Failed to delete student deal.')
    }
  }

  async function handleProductToggle(product: any) {
    try {
      await updateAdminProductStudentDeal(product.id, !product.studentDeal)
      setProducts((current) =>
        current.map((item) =>
          item.id === product.id ? { ...item, studentDeal: !product.studentDeal } : item,
        ),
      )
    } catch (error) {
      console.error('Failed to update product student deal flag', error)
      setMessage('Failed to update product.')
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Student Deals</h1>
          <p className="text-sm text-muted-foreground">Manage verified student offers and storefront deal products.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 size-4" /> Add Deal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Student Deal</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateDeal} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Deal Title</Label>
                  <Input required value={formData.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="Back-to-school laptop offer" />
                </div>
                <div className="space-y-2">
                  <Label>Slug</Label>
                  <Input required value={formData.slug} onChange={(event) => updateForm('slug', slugify(event.target.value))} placeholder="back-to-school-laptop-offer" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={formData.description} onChange={(event) => updateForm('description', event.target.value)} placeholder="Short note shown to admins and later reusable on the storefront." />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Discount Type</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.discountType} onChange={(event) => updateForm('discountType', event.target.value)}>
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED">Fixed amount</option>
                    <option value="PRICE_OVERRIDE">Student price</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Value</Label>
                  <Input required min="0" type="number" value={formData.discountValue} onChange={(event) => updateForm('discountValue', event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.status} onChange={(event) => updateForm('status', event.target.value)}>
                    <option value="ACTIVE">Active</option>
                    <option value="DRAFT">Draft</option>
                    <option value="PAUSED">Paused</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Product</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.productId} onChange={(event) => updateForm('productId', event.target.value)}>
                    <option value="">All eligible products</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.categoryId} onChange={(event) => updateForm('categoryId', event.target.value)}>
                    <option value="">No category limit</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Valid From</Label>
                  <Input required type="date" value={formData.validFrom} onChange={(event) => updateForm('validFrom', event.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Valid To</Label>
                  <Input type="date" value={formData.validTo} onChange={(event) => updateForm('validTo', event.target.value)} />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Award className="mr-2 size-4" />}
                Create Student Deal
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {message && <p className="text-sm text-muted-foreground">{message}</p>}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Deals</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{activeDeals}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Deal Products</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{activeProducts}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Student Profiles</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Managed from Customers CRM</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Deal Campaigns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Deal</th>
                  <th className="h-10 px-4 font-medium">Discount</th>
                  <th className="h-10 px-4 font-medium">Target</th>
                  <th className="h-10 px-4 font-medium">Status</th>
                  <th className="h-10 px-4 font-medium">Ends</th>
                  <th className="h-10 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">Loading student deals...</td></tr>
                ) : deals.length === 0 ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">No student deals created yet.</td></tr>
                ) : deals.map((deal) => (
                  <tr key={deal.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4">
                      <div className="font-medium">{deal.title}</div>
                      <div className="text-xs text-muted-foreground">{deal.slug}</div>
                    </td>
                    <td className="p-4">{formatDiscount(deal)}</td>
                    <td className="p-4 text-muted-foreground">{deal.product?.name || deal.category?.name || 'All student deal products'}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusClass(deal.status)}`}>
                        {deal.status}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">{deal.validTo ? new Date(deal.validTo).toLocaleDateString() : 'No end date'}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleStatusChange(deal.id, deal.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE')}>
                          {deal.status === 'ACTIVE' ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(deal.id)}>
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Product Eligibility</CardTitle>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input className="pl-8" placeholder="Search products..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Product</th>
                  <th className="h-10 px-4 font-medium">SKU</th>
                  <th className="h-10 px-4 font-medium">Price</th>
                  <th className="h-10 px-4 font-medium">Status</th>
                  <th className="h-10 px-4 font-medium text-right">Student Deal</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="p-4 text-center text-muted-foreground">Loading products...</td></tr>
                ) : filteredProducts.length === 0 ? (
                  <tr><td colSpan={5} className="p-4 text-center text-muted-foreground">No products found.</td></tr>
                ) : filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center overflow-hidden rounded-md bg-muted">
                          {product.images?.[0]?.imageUrl ? (
                            <img src={product.images[0].imageUrl} alt={product.name} className="h-full w-full object-cover" />
                          ) : (
                            <Award className="size-4 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium">{product.name}</div>
                          <div className="text-xs text-muted-foreground">{product.category?.name || 'Uncategorized'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{product.sku}</td>
                    <td className="p-4">{formatNaira(Number(product.discountPrice || product.price || 0))}</td>
                    <td className="p-4">
                      <Badge variant={product.status === 'ACTIVE' ? 'default' : 'secondary'}>{product.status}</Badge>
                    </td>
                    <td className="p-4 text-right">
                      <Button variant={product.studentDeal ? 'default' : 'outline'} size="sm" onClick={() => handleProductToggle(product)}>
                        {product.studentDeal ? <Eye className="mr-2 size-4" /> : <EyeOff className="mr-2 size-4" />}
                        {product.studentDeal ? 'Listed' : 'Hidden'}
                      </Button>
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

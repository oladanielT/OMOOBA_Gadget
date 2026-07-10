'use client'

import { useState, useEffect, use, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Upload, Save, Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  deleteAdminProductImage,
  getAdminBrands,
  getAdminCategories,
  getAdminProductById,
  updateAdminProduct,
  uploadAdminProductImage,
} from '@/lib/admin-supabase'

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [categories, setCategories] = useState<any[]>([])
  const [brands, setBrands] = useState<any[]>([])
  const [images, setImages] = useState<any[]>([])
  const imageInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    compareAtPrice: '',
    sku: '',
    barcode: '',
    status: 'ACTIVE',
    categoryId: '',
    brandId: '',
    condition: 'NEW',
    conditionGrade: '',
    warranty: '',
    processor: '',
    ram: '',
    storage: '',
    display: '',
    camera: '',
    battery: '',
    includedAccessories: '',
    colors: '',
  })

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const [product, categoryData, brandData] = await Promise.all([
          getAdminProductById(id),
          getAdminCategories(),
          getAdminBrands(),
        ])
        setCategories(categoryData)
        setBrands(brandData)
        setImages([...(product.images || [])].sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0)))
        setFormData({
          name: product.name || '',
          slug: product.slug || '',
          description: product.description || '',
          price: product.price?.toString() || '',
          compareAtPrice: product.costPrice?.toString() || '',
          sku: product.sku || '',
          barcode: product.barcode || '',
          status: product.status || 'ACTIVE',
          categoryId: product.categoryId || '',
          brandId: product.brandId || '',
          condition: product.condition || 'NEW',
          conditionGrade: product.conditionGrade || '',
          warranty: product.warranty || '',
          processor: product.processor || '',
          ram: product.ram || '',
          storage: product.storage || '',
          display: product.display || '',
          camera: product.camera || '',
          battery: product.battery || '',
          includedAccessories: product.includedAccessories || '',
          colors: product.colors || '',
        })
      } catch (error) {
        console.error('Failed to fetch product', error)
        alert('Failed to load product data')
      } finally {
        setFetching(false)
      }
    }
    fetchProduct()
  }, [id])

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value
    setFormData({
      ...formData,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        compareAtPrice: formData.compareAtPrice ? parseFloat(formData.compareAtPrice) : null,
      }
      
      await updateAdminProduct(id, payload)
      router.push('/admin/products')
      router.refresh()
    } catch (error) {
      console.error('Error updating product:', error)
      alert('Failed to update product. Check console.')
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return

    setUploadingImages(true)
    try {
      const uploadedImages = await Promise.all(files.map((file) => uploadAdminProductImage(id, file, formData.name)))
      setImages((current) => [...current, ...uploadedImages])
    } catch (error) {
      console.error('Failed to upload product images:', error)
      alert('Failed to upload product images.')
    } finally {
      setUploadingImages(false)
      if (imageInputRef.current) imageInputRef.current.value = ''
    }
  }

  const handleDeleteImage = async (imageId: string) => {
    if (!confirm('Remove this product image?')) return

    try {
      await deleteAdminProductImage(imageId)
      setImages((current) => current.filter((image) => image.id !== imageId))
    } catch (error) {
      console.error('Failed to remove product image:', error)
      alert('Failed to remove product image.')
    }
  }

  if (fetching) return <div className="p-8">Loading product data...</div>

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/products">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Edit Product</h1>
            <p className="text-sm text-muted-foreground">Update product details.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/products">Cancel</Link>
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input 
                  id="name" 
                  required 
                  value={formData.name} 
                  onChange={handleNameChange}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="slug">URL Slug *</Label>
                <Input 
                  id="slug" 
                  required 
                  value={formData.slug} 
                  onChange={(e) => setFormData({...formData, slug: e.target.value})}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <textarea 
                  id="description" 
                  rows={5}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={formData.description} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pricing & Inventory</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="price">Price (₦) *</Label>
                  <Input 
                    id="price" 
                    type="number" 
                    required 
                    min="0"
                    step="0.01"
                    value={formData.price} 
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="compareAtPrice">Compare at Price (₦)</Label>
                  <Input 
                    id="compareAtPrice" 
                    type="number" 
                    min="0"
                    step="0.01"
                    value={formData.compareAtPrice} 
                    onChange={(e) => setFormData({...formData, compareAtPrice: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input 
                    id="sku" 
                    value={formData.sku} 
                    onChange={(e) => setFormData({...formData, sku: e.target.value})}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="barcode">Barcode</Label>
                  <Input 
                    id="barcode" 
                    value={formData.barcode} 
                    onChange={(e) => setFormData({...formData, barcode: e.target.value})}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Structured Specs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="processor">Processor</Label>
                  <Input id="processor" value={formData.processor} onChange={(e) => setFormData({...formData, processor: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="ram">RAM</Label>
                  <Input id="ram" value={formData.ram} onChange={(e) => setFormData({...formData, ram: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="storage">Storage</Label>
                  <Input id="storage" value={formData.storage} onChange={(e) => setFormData({...formData, storage: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="display">Display</Label>
                  <Input id="display" value={formData.display} onChange={(e) => setFormData({...formData, display: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="camera">Camera</Label>
                  <Input id="camera" value={formData.camera} onChange={(e) => setFormData({...formData, camera: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="battery">Battery</Label>
                  <Input id="battery" value={formData.battery} onChange={(e) => setFormData({...formData, battery: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="warranty">Warranty</Label>
                  <Input id="warranty" value={formData.warranty} onChange={(e) => setFormData({...formData, warranty: e.target.value})} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="conditionGrade">Condition Grade</Label>
                  <Input id="conditionGrade" value={formData.conditionGrade} onChange={(e) => setFormData({...formData, conditionGrade: e.target.value})} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="includedAccessories">Included Accessories</Label>
                <Input id="includedAccessories" value={formData.includedAccessories} onChange={(e) => setFormData({...formData, includedAccessories: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="colors">Colours</Label>
                <Input id="colors" value={formData.colors} onChange={(e) => setFormData({...formData, colors: e.target.value})} />
                <p className="text-[10px] text-muted-foreground">Separate multiple colours with commas.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2">
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="DRAFT">Draft</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
              <div className="mt-4 grid gap-2">
                <Label htmlFor="condition">Condition</Label>
                <select
                  id="condition"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.condition}
                  onChange={(e) => setFormData({...formData, condition: e.target.value})}
                >
                  <option value="NEW">New</option>
                  <option value="UK_USED">UK Used</option>
                  <option value="REFURBISHED">Refurbished</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Organization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="categoryId">Category ID</Label>
                <select
                  id="categoryId"
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.categoryId}
                  onChange={(e) => setFormData({...formData, categoryId: e.target.value})}
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="brandId">Brand ID</Label>
                <select
                  id="brandId"
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.brandId}
                  onChange={(e) => setFormData({...formData, brandId: e.target.value})}
                >
                  <option value="">Select brand</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>{brand.name}</option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Product Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />
              <button
                type="button"
                className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center transition-colors hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-60"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploadingImages}
              >
                {uploadingImages ? (
                  <Loader2 className="mb-2 size-8 animate-spin text-muted-foreground" />
                ) : (
                  <Upload className="mb-2 size-8 text-muted-foreground" />
                )}
                <p className="text-sm font-medium">{uploadingImages ? 'Uploading images...' : 'Click to upload images'}</p>
                <p className="mt-1 text-xs text-muted-foreground">PNG, JPG, GIF or WebP. Stored as compressed WebP.</p>
              </button>
              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  {images.map((image) => (
                    <div key={image.id} className="group relative aspect-square overflow-hidden rounded-md border bg-muted">
                      <img src={image.imageUrl} alt={image.altText || formData.name} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        className="absolute right-2 top-2 inline-flex size-8 items-center justify-center rounded-md bg-background/90 text-destructive opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
                        onClick={() => handleDeleteImage(image.id)}
                        aria-label="Remove image"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="text-xs text-muted-foreground">
                {images.length} image{images.length === 1 ? '' : 's'} attached to this product.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}

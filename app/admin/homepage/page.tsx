'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Image as ImageIcon, Plus, GripVertical, 
  Trash2, Eye, EyeOff, Save, Link as LinkIcon
} from 'lucide-react'

// Mock initial data
const INITIAL_BANNERS = [
  { id: '1', title: 'iPhone 15 Pro', subtitle: 'Titanium. So strong. So light.', status: 'PUBLISHED', priority: 1, image: '' },
  { id: '2', title: 'MacBook Air M3', subtitle: 'Lean. Mean. M3 machine.', status: 'DRAFT', priority: 2, image: '' },
]

const INITIAL_SECTIONS = [
  { id: 'sec-1', title: 'Featured Products', type: 'product_grid', active: true, order: 1 },
  { id: 'sec-2', title: 'Student Deals', type: 'banner', active: true, order: 2 },
  { id: 'sec-3', title: 'Top Brands', type: 'brand_list', active: true, order: 3 },
  { id: 'sec-4', title: 'New Arrivals', type: 'product_carousel', active: false, order: 4 },
]

export default function HomepageBuilderPage() {
  const [activeTab, setActiveTab] = useState('banners')
  const [banners, setBanners] = useState<any[]>([])
  const [sections, setSections] = useState(INITIAL_SECTIONS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBanners()
  }, [])

  const fetchBanners = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/banners')
      setBanners(data.data || [])
    } catch (error) {
      console.error('Failed to fetch banners', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddBanner = async () => {
    try {
      const newBanner = { title: 'New Banner', imageUrl: '', status: 'DRAFT', priority: banners.length + 1 }
      await axios.post('http://localhost:5000/api/admin/banners', newBanner)
      fetchBanners()
    } catch (error) {
      console.error('Failed to create banner', error)
    }
  }

  const handleUpdateBanner = async (id: string, updates: any) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/banners/${id}`, updates)
      fetchBanners()
    } catch (error) {
      console.error('Failed to update banner', error)
    }
  }

  const handleDeleteBanner = async (id: string) => {
    if(!confirm('Delete this banner?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/banners/${id}`)
      fetchBanners()
    } catch (error) {
      console.error('Failed to delete banner', error)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Homepage Builder</h1>
          <p className="text-sm text-muted-foreground">Manage your storefront banners and homepage sections.</p>
        </div>
      </div>

      <div className="flex space-x-2 border-b">
        <button
          onClick={() => setActiveTab('banners')}
          className={`px-4 py-2 text-sm font-medium ${activeTab === 'banners' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`}
        >
          Hero Banners
        </button>
        <button
          onClick={() => setActiveTab('sections')}
          className={`px-4 py-2 text-sm font-medium ${activeTab === 'sections' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`}
        >
          Homepage Sections
        </button>
      </div>

      {activeTab === 'banners' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button onClick={handleAddBanner}>
              <Plus className="mr-2 size-4" /> Add New Banner
            </Button>
          </div>
          
          <div className="grid gap-6">
            {banners.map((banner) => (
              <Card key={banner.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col gap-6 md:flex-row md:items-start">
                    <div className="flex size-40 shrink-0 items-center justify-center rounded-lg border border-dashed bg-muted">
                      <ImageIcon className="size-8 text-muted-foreground" />
                    </div>
                    
                    <div className="flex-1 space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input 
                            defaultValue={banner.title} 
                            onBlur={(e) => handleUpdateBanner(banner.id, { title: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Subtitle</Label>
                          <Input 
                            defaultValue={banner.subtitle} 
                            onBlur={(e) => handleUpdateBanner(banner.id, { subtitle: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>CTA Link</Label>
                          <div className="relative">
                            <LinkIcon className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                            <Input 
                              className="pl-8" 
                              placeholder="/products/..." 
                              defaultValue={banner.ctaLink}
                              onBlur={(e) => handleUpdateBanner(banner.id, { ctaLink: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Status</Label>
                          <select 
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                            value={banner.status}
                            onChange={(e) => handleUpdateBanner(banner.id, { status: e.target.value })}
                          >
                            <option value="ACTIVE">Active</option>
                            <option value="DRAFT">Draft</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex shrink-0 flex-row gap-2 md:flex-col">
                      <Button variant="outline" size="icon">
                        <GripVertical className="size-4" />
                      </Button>
                      <Button variant="outline" size="icon" className="text-destructive" onClick={() => handleDeleteBanner(banner.id)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'sections' && (
        <Card>
          <CardHeader>
            <CardTitle>Section Ordering</CardTitle>
            <CardDescription>Drag and drop to reorder sections on the homepage. Toggle visibility.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {sections.map((section) => (
                <div key={section.id} className="flex items-center gap-4 rounded-lg border p-4 bg-background">
                  <GripVertical className="size-5 cursor-move text-muted-foreground" />
                  <div className="flex-1">
                    <p className="font-medium">{section.title}</p>
                    <p className="text-xs text-muted-foreground">Type: {section.type.replace('_', ' ')}</p>
                  </div>
                  <Button variant="ghost" size="icon" className={section.active ? 'text-primary' : 'text-muted-foreground'}>
                    {section.active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </Button>
                  <Button variant="ghost" size="sm">Edit</Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

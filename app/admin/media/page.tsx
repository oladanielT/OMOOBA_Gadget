'use client'

import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Upload, Trash2, Loader2, Image as ImageIcon, Link as LinkIcon, Copy } from 'lucide-react'

export default function MediaLibraryPage() {
  const [media, setMedia] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchMedia()
  }, [])

  const fetchMedia = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/media')
      setMedia(data.data || [])
    } catch (error) {
      console.error('Failed to fetch media', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      await axios.post('http://localhost:5000/api/admin/media/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      fetchMedia()
    } catch (error) {
      console.error('Failed to upload media', error)
      alert('Failed to upload media')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this file permanently?')) return
    try {
      await axios.delete(`http://localhost:5000/api/admin/media/${id}`)
      fetchMedia()
    } catch (error) {
      console.error('Failed to delete media', error)
    }
  }

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  const handleCopy = (url: string) => {
    const fullUrl = `http://localhost:5000${url}`
    navigator.clipboard.writeText(fullUrl)
    alert('URL copied to clipboard!')
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Media Library</h1>
          <p className="text-sm text-muted-foreground">Manage product images and promotional banners.</p>
        </div>
        <div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleUpload} 
            className="hidden" 
            accept="image/*"
          />
          <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Upload className="mr-2 size-4" />}
            {uploading ? 'Uploading...' : 'Upload Image'}
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search media by filename..." className="pl-8" />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      ) : media.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <ImageIcon className="size-10 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No media uploaded</h3>
          <p className="text-sm text-muted-foreground">Upload images to use them in your products and banners.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {media.map((item) => (
            <Card key={item.id} className="group overflow-hidden rounded-lg border transition-all hover:border-primary">
              <div className="relative aspect-square bg-muted">
                <img 
                  src={`http://localhost:5000${item.url}`} 
                  alt={item.filename} 
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button variant="secondary" size="icon" onClick={() => handleCopy(item.url)} title="Copy URL">
                    <LinkIcon className="size-4" />
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => handleDelete(item.id)} title="Delete">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <CardContent className="p-3">
                <p className="truncate text-sm font-medium" title={item.filename}>{item.filename}</p>
                <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{formatSize(item.size)}</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

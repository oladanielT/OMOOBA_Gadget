'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, CheckCircle, XCircle, Trash2, Star } from 'lucide-react'

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReviews()
  }, [])

  const fetchReviews = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/admin/reviews')
      setReviews(data.data || [])
    } catch (error) {
      console.error('Failed to fetch reviews', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/reviews/${id}/status`, { status })
      fetchReviews()
    } catch (error) {
      console.error('Failed to update review status', error)
      alert('Failed to update review status')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this review permanently?')) return
    try {
      await axios.delete(`http://localhost:5000/api/admin/reviews/${id}`)
      fetchReviews()
    } catch (error) {
      console.error('Failed to delete review', error)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reviews</h1>
          <p className="text-sm text-muted-foreground">Manage customer product reviews.</p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div className="relative w-80">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input placeholder="Search reviews..." className="pl-8" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="h-10 px-4 font-medium">Product</th>
                  <th className="h-10 px-4 font-medium">Customer</th>
                  <th className="h-10 px-4 font-medium">Rating</th>
                  <th className="h-10 px-4 font-medium">Comment</th>
                  <th className="h-10 px-4 font-medium">Status</th>
                  <th className="h-10 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">Loading reviews...</td></tr>
                ) : reviews.length === 0 ? (
                  <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">No pending reviews.</td></tr>
                ) : reviews.map(review => (
                  <tr key={review.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 font-medium">
                      {review.product?.name}
                      <p className="text-xs text-muted-foreground">{review.product?.sku}</p>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {review.user?.firstName} {review.user?.lastName}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center">
                        {review.rating} <Star className="ml-1 size-3 text-yellow-500 fill-yellow-500" />
                      </div>
                    </td>
                    <td className="p-4 max-w-xs truncate text-muted-foreground" title={review.comment}>
                      {review.comment || '-'}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        review.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                        review.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {review.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {review.status === 'PENDING' && (
                        <>
                          <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-700" onClick={() => handleUpdateStatus(review.id, 'APPROVED')} title="Approve">
                            <CheckCircle className="size-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700" onClick={() => handleUpdateStatus(review.id, 'REJECTED')} title="Reject">
                            <XCircle className="size-4" />
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => handleDelete(review.id)} title="Delete">
                        <Trash2 className="size-4" />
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

'use client'

import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { getProductReviews, submitProductReview } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ rating: 5, title: '', comment: '' })
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      setIsLoggedIn(true)
    }
    fetchReviews()
  }, [])

  async function fetchReviews() {
    setLoading(true)
    const data = await getProductReviews(productId)
    setReviews(data || [])
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const response = await submitProductReview(productId, form)
      if (response.success) {
        setForm({ rating: 5, title: '', comment: '' })
        fetchReviews()
        alert('Review submitted successfully!')
      } else {
        alert(response.message || 'Failed to submit review')
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mt-16 border-t pt-10">
      <h2 className="font-serif text-2xl font-semibold tracking-tight mb-8">Customer Reviews</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {loading ? (
            <p>Loading reviews...</p>
          ) : reviews.length > 0 ? (
            reviews.map((review: any) => (
              <div key={review.id} className="border-b pb-8 last:border-0 last:pb-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex text-primary">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`size-4 ${i < review.rating ? 'fill-primary' : 'text-muted-foreground/30'}`} />
                    ))}
                  </div>
                  <span className="font-semibold">{review.title}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  {review.customer.firstName} {review.customer.lastName} on {new Date(review.createdAt).toLocaleDateString()}
                </p>
                <p className="text-muted-foreground">{review.comment}</p>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">No reviews yet. Be the first to review this product!</p>
          )}
        </div>

        <div>
          <div className="bg-muted/30 p-6 rounded-2xl border">
            <h3 className="font-semibold text-lg mb-4">Write a Review</h3>
            {isLoggedIn ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Rating</Label>
                  <div className="flex gap-1 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star 
                        key={i} 
                        className={`size-6 cursor-pointer ${i < form.rating ? 'fill-primary text-primary' : 'text-muted-foreground/30'}`} 
                        onClick={() => setForm({ ...form, rating: i + 1 })}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <Label htmlFor="title">Review Title</Label>
                  <Input 
                    id="title" 
                    value={form.title} 
                    onChange={e => setForm({ ...form, title: e.target.value })} 
                    placeholder="Brief summary of your review"
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="comment">Your Review</Label>
                  <Textarea 
                    id="comment" 
                    value={form.comment} 
                    onChange={e => setForm({ ...form, comment: e.target.value })} 
                    placeholder="What did you like or dislike?"
                    rows={4}
                    required
                  />
                </div>
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </form>
            ) : (
              <div>
                <p className="text-sm text-muted-foreground mb-4">You must be logged in to write a review.</p>
                <Button variant="outline" className="w-full" onClick={() => window.location.href = '/login'}>
                  Log in
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import { Card, CardContent } from '@/components/ui/card'

export default function StudentDealsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Student Deals</h1>
        <p className="text-sm text-muted-foreground">Manage exclusive offers for students.</p>
      </div>
      <Card><CardContent className="p-6 text-muted-foreground text-center">No active student deals.</CardContent></Card>
    </div>
  )
}

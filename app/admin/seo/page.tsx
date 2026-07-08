'use client'

import { Card, CardContent } from '@/components/ui/card'

export default function SeoPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">SEO Configuration</h1>
        <p className="text-sm text-muted-foreground">Manage global meta tags and social sharing settings.</p>
      </div>
      <Card><CardContent className="p-6 text-muted-foreground text-center">Global SEO settings configuration.</CardContent></Card>
    </div>
  )
}

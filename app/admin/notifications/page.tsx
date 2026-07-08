'use client'

import { Card, CardContent } from '@/components/ui/card'

export default function NotificationsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="text-sm text-muted-foreground">Manage system and customer notifications.</p>
      </div>
      <Card><CardContent className="p-6 text-muted-foreground text-center">No new notifications.</CardContent></Card>
    </div>
  )
}

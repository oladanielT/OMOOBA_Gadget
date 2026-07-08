'use client'

import { Card, CardContent } from '@/components/ui/card'

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
        <p className="text-sm text-muted-foreground">Manage store preferences, shipping zones, and payments.</p>
      </div>
      <Card><CardContent className="p-6 text-muted-foreground text-center">System configuration settings.</CardContent></Card>
    </div>
  )
}

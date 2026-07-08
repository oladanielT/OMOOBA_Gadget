'use client'

import { Card, CardContent } from '@/components/ui/card'

export default function ReportsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">Generate and export financial and inventory reports.</p>
      </div>
      <Card><CardContent className="p-6 text-muted-foreground text-center">Reporting module loaded.</CardContent></Card>
    </div>
  )
}

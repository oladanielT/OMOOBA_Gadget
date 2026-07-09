'use client'

export default function RepairsPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Repair Status</h1>
      
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
          <p>You have no active repair requests.</p>
          <p className="mt-2 text-sm">Need a repair? Contact our support team or bring your device to our service center.</p>
        </div>
      </div>
    </div>
  )
}

export default function DashboardOverviewPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold tracking-tight">Overview</h1>
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Quick Stats */}
        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
          <p className="mt-2 text-3xl font-semibold">12</p>
        </div>
        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Active Repairs</p>
          <p className="mt-2 text-3xl font-semibold">1</p>
        </div>
        <div className="rounded-2xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Saved Items</p>
          <p className="mt-2 text-3xl font-semibold">4</p>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Recent Activity</h2>
        <div className="mt-4 flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
          <p>No recent activity.</p>
        </div>
      </div>
    </div>
  )
}

import { ReactNode } from 'react'
import { Metadata } from 'next'
import { AdminSidebar, AdminHeader } from '@/components/admin/admin-layout'

export const metadata: Metadata = {
  title: 'Admin Dashboard — OMOOBA',
  description: 'Manage your marketplace',
}

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden w-64 shrink-0 md:block">
        <AdminSidebar />
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

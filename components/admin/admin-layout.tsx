'use client'

import { ReactNode, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import '@/lib/api'
import { 
  LayoutDashboard, ShoppingCart, Users, Package, Wrench, 
  RefreshCw, Tag, Image as ImageIcon, BarChart3, Settings, 
  Bell, Shield, Search, Menu, X, Box, Folders, Award, 
  MessageSquare, LayoutTemplate, FileText, LogOut
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { clearSupabaseSession } from '@/lib/auth'

const SIDEBAR_GROUPS = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
      { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
      { label: 'Reports', href: '/admin/reports', icon: FileText },
    ]
  },
  {
    title: 'Catalog',
    items: [
      { label: 'Products', href: '/admin/products', icon: Package },
      { label: 'Categories', href: '/admin/categories', icon: Folders },
      { label: 'Brands', href: '/admin/brands', icon: Award },
      { label: 'Inventory', href: '/admin/inventory', icon: Box },
    ]
  },
  {
    title: 'Sales & Customers',
    items: [
      { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
      { label: 'Customers (CRM)', href: '/admin/customers', icon: Users },
      { label: 'Reviews', href: '/admin/reviews', icon: MessageSquare },
    ]
  },
  {
    title: 'Services',
    items: [
      { label: 'Repairs', href: '/admin/repairs', icon: Wrench },
      { label: 'Trade-In', href: '/admin/trade-in', icon: RefreshCw },
    ]
  },
  {
    title: 'Marketing',
    items: [
      { label: 'Coupons', href: '/admin/coupons', icon: Tag },
      { label: 'Student Deals', href: '/admin/student-deals', icon: Award },
      { label: 'SEO', href: '/admin/seo', icon: Search },
    ]
  },
  {
    title: 'Storefront',
    items: [
      { label: 'Homepage Builder', href: '/admin/homepage', icon: LayoutTemplate },
      { label: 'Media Library', href: '/admin/media', icon: ImageIcon },
    ]
  },
  {
    title: 'System',
    items: [
      { label: 'Settings', href: '/admin/settings', icon: Settings },
      { label: 'Notifications', href: '/admin/notifications', icon: Bell },
      { label: 'Users & Roles', href: '/admin/users', icon: Shield },
    ]
  }
]

export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await clearSupabaseSession()
    onNavigate?.()
    router.push('/login')
    router.refresh()
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto border-r bg-muted/20 px-4 py-6">
      <div className="mb-8 flex items-center gap-2 px-2">
        <span className="flex size-8 items-center justify-center rounded-md bg-primary font-serif font-bold text-primary-foreground">
          O
        </span>
        <span className="font-serif text-xl font-bold tracking-tight">Admin OS</span>
      </div>

      <nav className="flex flex-1 flex-col gap-6">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.title}>
            <h4 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {group.title}
            </h4>
            <div className="flex flex-col gap-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      isActive 
                        ? 'bg-primary text-primary-foreground' 
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="mt-6 border-t pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </div>
    </div>
  )
}

export function AdminHeader() {
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [adminName, setAdminName] = useState('Admin User')
  const [adminRole, setAdminRole] = useState('Admin')

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    if (!token || !userStr) {
      router.push('/login')
      return
    }

    try {
      const user = JSON.parse(userStr)
      if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
        router.push('/dashboard')
        return
      }
      setAdminName(`${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email)
      setAdminRole(user.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin')
    } catch {
      router.push('/login')
    }
  }, [router])

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileOpen])

  return (
    <header className="relative z-40 flex h-14 shrink-0 items-center gap-3 border-b bg-background px-3 sm:h-16 sm:gap-4 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label="Open admin navigation"
        aria-expanded={mobileOpen}
      >
        <Menu className="size-5" />
      </Button>
      <div className="flex flex-1 items-center gap-4">
        <h1 className="truncate text-base font-semibold sm:text-lg">Dashboard</h1>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon">
          <Bell className="size-5" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-full bg-primary/20" />
          <div className="hidden flex-col sm:flex">
            <span className="text-sm font-medium leading-none">{adminName}</span>
            <span className="text-xs text-muted-foreground">{adminRole}</span>
          </div>
        </div>
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-label="Close admin navigation"
          />
          <div className="absolute left-0 top-0 h-full w-[min(20rem,88vw)] overflow-hidden bg-background shadow-xl">
            <button
              className="absolute right-3 top-3 z-10 inline-flex size-8 items-center justify-center rounded-lg transition-colors hover:bg-muted"
              onClick={() => setMobileOpen(false)}
              aria-label="Close admin navigation"
            >
              <X className="size-5" />
            </button>
            <AdminSidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}
    </header>
  )
}

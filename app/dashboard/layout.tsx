'use client'
import { ReactNode, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Package, User, Heart, Wrench, LogOut, MapPin } from 'lucide-react'

const DASHBOARD_LINKS = [
  { href: '/dashboard', label: 'Overview', icon: User },
  { href: '/dashboard/orders', label: 'Order History', icon: Package },
  { href: '/dashboard/wishlist', label: 'Saved Items', icon: Heart },
  { href: '/dashboard/repairs', label: 'Repair Status', icon: Wrench },
  { href: '/dashboard/addresses', label: 'Address Book', icon: MapPin },
]

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [userEmail, setUserEmail] = useState<string>('')

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        setUserEmail(user.email)
      } catch (e) {}
    } else {
      router.push('/login')
    }
  }, [router])

  const handleSignOut = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/login')
  }

  return (
    <div className="flex min-h-dvh flex-col bg-muted/20">
      <SiteHeader />
      <main className="flex-1 px-3 py-6 sm:px-4 sm:py-8 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-4 md:gap-8">
            {/* Sidebar */}
            <aside className="md:col-span-1">
              <div className="md:sticky md:top-24 md:rounded-2xl md:border md:bg-card md:p-4 md:shadow-sm">
                <div className="mb-4 rounded-lg border bg-card px-4 py-3 shadow-sm md:mb-6 md:border-0 md:bg-transparent md:px-3 md:pt-2 md:shadow-none">
                  <p className="font-medium">My Account</p>
                  <p className="truncate text-sm text-muted-foreground">{userEmail || 'Loading...'}</p>
                </div>
                <nav className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-2 md:mx-0 md:flex-col md:overflow-visible md:px-0 md:pb-0">
                  {DASHBOARD_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex shrink-0 items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-muted md:border-0 md:bg-transparent ${
                        pathname === link.href ? 'text-primary md:bg-muted' : ''
                      }`}
                    >
                      <link.icon className="size-4" />
                      {link.label}
                    </Link>
                  ))}
                  <button onClick={handleSignOut} className="flex shrink-0 items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 md:mt-4 md:w-full md:border-0 md:bg-transparent">
                    <LogOut className="size-4" />
                    Sign Out
                  </button>
                </nav>
              </div>
            </aside>
            {/* Main Content */}
            <div className="md:col-span-3">
              {children}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

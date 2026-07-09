'use client'
import { ReactNode, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { clearSupabaseSession, ensureSupabaseSession, getStoredAppUser } from '@/lib/auth'
import { Package, User, Heart, Wrench, LogOut } from 'lucide-react'

const DASHBOARD_LINKS = [
  { href: '/dashboard', label: 'Overview', icon: User },
  { href: '/dashboard/orders', label: 'Order History', icon: Package },
  { href: '/dashboard/wishlist', label: 'Saved Items', icon: Heart },
  { href: '/dashboard/repairs', label: 'Repair Status', icon: Wrench },
]

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [userEmail, setUserEmail] = useState<string>('')
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadSession() {
      const storedUser = getStoredAppUser()

      if (storedUser) {
        setUserEmail(storedUser.email)
      }

      try {
        const currentSession = await ensureSupabaseSession()

        if (cancelled) {
          return
        }

        if (!currentSession) {
          router.replace('/login')
          return
        }

        setUserEmail(currentSession.profile.email)
        setCheckingAuth(false)
      } catch {
        if (!cancelled) {
          router.replace('/login')
        }
      }
    }

    loadSession()

    return () => {
      cancelled = true
    }
  }, [router])

  const handleSignOut = async () => {
    await clearSupabaseSession()
    router.replace('/login')
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-dvh flex-col bg-muted/20">
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-4 py-10">
          <p className="text-sm text-muted-foreground">Checking your session...</p>
        </main>
        <SiteFooter />
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col bg-muted/20">
      <SiteHeader />
      <main className="flex-1 px-4 py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Sidebar */}
            <aside className="md:col-span-1">
              <div className="sticky top-24 rounded-2xl border bg-card p-4 shadow-sm">
                <div className="mb-6 px-3 pt-2">
                  <p className="font-medium">My Account</p>
                  <p className="text-sm text-muted-foreground">{userEmail || 'Loading...'}</p>
                </div>
                <nav className="flex flex-col gap-1">
                  {DASHBOARD_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                    >
                      <link.icon className="size-4" />
                      {link.label}
                    </Link>
                  ))}
                  <button onClick={handleSignOut} className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10">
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

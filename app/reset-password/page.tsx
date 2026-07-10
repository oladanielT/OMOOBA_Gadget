'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { clearSupabaseSession, persistSupabaseSession } from '@/lib/auth'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function verifySession() {
      const { data, error: sessionError } = await supabase.auth.getSession()

      if (cancelled) return

      if (sessionError) {
        setError(sessionError.message)
        setLoading(false)
        return
      }

      if (!data.session) {
        setReady(false)
        setLoading(false)
        return
      }

      try {
        await persistSupabaseSession(data.session)
      } catch {
        // Recovery links can still be valid even if profile sync is temporarily unavailable.
      }

      if (!cancelled) {
        setReady(true)
        setLoading(false)
      }
    }

    verifySession()

    return () => {
      cancelled = true
    }
  }, [])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setMessage(null)

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      setSaving(false)
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      setSaving(false)
      return
    }

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      })

      if (updateError) {
        throw updateError
      }

      setMessage('Password updated successfully. Redirecting you to your account...')

      const { data } = await supabase.auth.getSession()
      if (data.session) {
        await persistSupabaseSession(data.session)
      }

      setTimeout(() => {
        router.replace('/dashboard/settings')
      }, 1200)
    } catch (err: any) {
      setError(err?.message || 'Failed to update password')
    } finally {
      setSaving(false)
    }
  }

  async function handleSignOut() {
    await clearSupabaseSession()
    router.replace('/login')
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm">
          <div className="space-y-2 text-center">
            <h1 className="font-serif text-3xl font-semibold tracking-tight">Set a new password</h1>
            <p className="text-sm text-muted-foreground">
              Choose a new password for your OMOOBA account.
            </p>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-muted-foreground">Checking recovery link...</div>
          ) : !ready ? (
            <div className="mt-6 space-y-4 text-center">
              <p className="text-sm text-muted-foreground">
                This recovery link is missing a valid session. Open the link from your email again.
              </p>
              <div className="flex flex-col gap-2">
                <Button render={<Link href="/forgot-password" />}>Send another reset link</Button>
                <Button variant="outline" render={<Link href="/login" />}>Back to sign in</Button>
              </div>
            </div>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="password">New password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm new password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}
              {message && <p className="text-sm text-primary">{message}</p>}

              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? 'Updating...' : 'Update password'}
              </Button>

              <div className="flex flex-col gap-2 text-center text-sm">
                <Link href="/forgot-password" className="text-muted-foreground hover:text-foreground">
                  Send a fresh recovery link
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="font-medium text-primary hover:underline"
                >
                  Sign out on this device
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

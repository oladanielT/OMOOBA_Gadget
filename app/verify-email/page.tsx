'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getStoredAppUser } from '@/lib/auth'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function VerifyEmailPage() {
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const storedUser = getStoredAppUser()
    if (storedUser?.email) {
      setEmail(storedUser.email)
    }
  }, [])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSending(true)
    setError(null)
    setMessage(null)

    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent('/dashboard/settings?verification=sent')}`
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo: redirectTo },
      })

      if (resendError) {
        throw resendError
      }

      setMessage(`We sent a verification email to ${email.trim()}.`)
    } catch (err: any) {
      setError(err?.message || 'Failed to send verification email')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm">
          <div className="space-y-2 text-center">
            <h1 className="font-serif text-3xl font-semibold tracking-tight">Verify your email</h1>
            <p className="text-sm text-muted-foreground">
              Send a fresh verification link to finish setting up your account.
            </p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                required
              />
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
            {message && <p className="text-sm text-primary">{message}</p>}

            <Button type="submit" className="w-full" disabled={sending}>
              {sending ? 'Sending...' : 'Resend verification email'}
            </Button>
          </form>

          <div className="mt-6 flex flex-col gap-2 text-center text-sm">
            <Link href="/login" className="font-medium text-primary hover:underline">
              Back to sign in
            </Link>
            <Link href="/forgot-password" className="text-muted-foreground hover:text-foreground">
              Need to recover your password instead?
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

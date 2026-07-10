'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { supabase } from '@/lib/supabase'
import { ensureSupabaseSession, getPostAuthRedirect, persistSupabaseSession } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Icons } from '@/components/icons'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password is required'),
})

type LoginValues = z.infer<typeof loginSchema>

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [googleLoading, setGoogleLoading] = useState(false)
  
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  useEffect(() => {
    let cancelled = false

    async function redirectSignedInUser() {
      try {
        const currentSession = await ensureSupabaseSession()

        if (!cancelled && currentSession) {
          router.replace(getPostAuthRedirect(currentSession.profile))
          return
        }
      } catch {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }

    }

    redirectSignedInUser()

    return () => {
      cancelled = true
    }
  }, [router])

  async function onSubmit(data: LoginValues) {
    try {
      setError(null)

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (authError) {
        setError(authError.message)
        return
      }

      if (!authData.session) {
        setError('Could not start a signed-in session. Please try again.')
        return
      }

      // Auth succeeded — persist the profile to localStorage (best-effort).
      // If this fails (e.g. race condition with onAuthStateChange, network blip),
      // the dashboard layout's ensureSupabaseSession will retry the profile sync.
      let redirectTo = '/dashboard'

      try {
        const profile = await persistSupabaseSession(authData.session)
        redirectTo = getPostAuthRedirect(profile)
      } catch {
        // Profile sync failed but auth session is valid; continue to dashboard.
      }

      router.replace(redirectTo)
    } catch (err: any) {
      setError(err.message || 'Failed to login')
    }
  }

  const handleGoogleLogin = async () => {
    try {
      setError(null)
      setGoogleLoading(true)

      const searchParams = new URLSearchParams(window.location.search)
      const next = searchParams.get('next')
      const callbackUrl = new URL('/auth/callback', window.location.origin)

      if (next && next.startsWith('/') && !next.startsWith('//')) {
        callbackUrl.searchParams.set('next', next)
      }

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl.toString(),
          queryParams: {
            prompt: 'select_account',
          },
        },
      })

      if (oauthError) {
        setError(oauthError.message)
        setGoogleLoading(false)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to initialize Google login')
      setGoogleLoading(false)
    }
  }

  return (
    <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
      <div className="flex flex-col space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Enter your email to sign in to your account
        </p>
      </div>

      <div className="grid gap-6">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                {...form.register('email')}
              />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/forgot-password" className="text-xs text-muted-foreground hover:text-primary">
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                {...form.register('password')}
              />
              {form.formState.errors.password && (
                <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
              )}
            </div>
            
            {error && <p className="text-sm font-medium text-destructive">{error}</p>}

            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>

            <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
              <Link href="/verify-email" className="hover:text-foreground">
                Resend verification
              </Link>
              <span aria-hidden="true">•</span>
              <Link href="/forgot-password" className="hover:text-foreground">
                Recover password
              </Link>
            </div>
          </div>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        <Button variant="outline" type="button" disabled={form.formState.isSubmitting || googleLoading} onClick={handleGoogleLogin}>
          <Icons.google className="mr-2 size-4" />
          {googleLoading ? 'Redirecting...' : 'Google'}
        </Button>
      </div>

      <p className="px-8 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  )
}

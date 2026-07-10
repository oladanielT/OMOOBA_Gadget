'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { getPostAuthRedirect, persistSupabaseSession } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

function resolveRedirectPath(next: string | null) {
  if (!next || !next.startsWith('/') || next.startsWith('//')) {
    return null
  }

  return next
}

export default function AuthCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function finishSignIn() {
      const { data, error: sessionError } = await supabase.auth.getSession()

      if (sessionError) {
        setError(sessionError.message)
        return
      }

      if (!data.session) {
        setError('Could not complete sign in. Please try again.')
        return
      }

      try {
        const next = resolveRedirectPath(searchParams.get('next'))
        let redirectTo = next || '/dashboard'
        try {
          const profile = await persistSupabaseSession(data.session)
          redirectTo = next || getPostAuthRedirect(profile)
        } catch {
          // Profile sync may fail due to race with onAuthStateChange; auth session is still valid.
        }
        router.replace(redirectTo)
      } catch (err: any) {
        setError(err.message || 'Could not complete sign in. Please try again.')
      }
    }

    finishSignIn()
  }, [router, searchParams])

  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-xl font-semibold">
          {error ? 'Sign in failed' : 'Completing sign in...'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || 'Please wait while we connect your account.'}
        </p>
      </div>
    </main>
  )
}

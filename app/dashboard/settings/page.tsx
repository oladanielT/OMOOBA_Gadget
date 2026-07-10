'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  KeyRound,
  Loader2,
  LogOut,
  MailCheck,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { supabase } from '@/lib/supabase'
import { getProfile, updateProfile } from '@/lib/api'
import {
  AppUser,
  clearSupabaseSession,
  getStoredAppUser,
  saveStoredAppUser,
} from '@/lib/auth'

type ProfileFormState = {
  firstName: string
  lastName: string
  phone: string
  avatar: string
}

type NoticeState =
  | {
      type: 'success' | 'error'
      message: string
    }
  | null

const emptyProfile: ProfileFormState = {
  firstName: '',
  lastName: '',
  phone: '',
  avatar: '',
}

export default function AccountSettingsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<ProfileFormState>(emptyProfile)
  const [email, setEmail] = useState('')
  const [emailVerified, setEmailVerified] = useState(false)
  const [loading, setLoading] = useState(true)
  const [profileSaving, setProfileSaving] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [verificationSending, setVerificationSending] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [profileNotice, setProfileNotice] = useState<NoticeState>(null)
  const [passwordNotice, setPasswordNotice] = useState<NoticeState>(null)
  const [verificationNotice, setVerificationNotice] = useState<NoticeState>(null)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [verificationError, setVerificationError] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadProfile() {
      try {
        const response = await getProfile()
        if (cancelled) return

        if (!response?.success) {
          throw new Error(response?.message || 'Could not load account settings')
        }

        const data = response.data
        setProfile({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          phone: data.phone || '',
          avatar: data.avatar || '',
        })
        setEmail(data.email || '')
        setEmailVerified(Boolean(data.emailVerified))

        const storedUser = getStoredAppUser()
        if (storedUser) {
          const nextUser: AppUser = {
            ...storedUser,
            firstName: data.firstName || storedUser.firstName,
            lastName: data.lastName || storedUser.lastName,
            email: data.email || storedUser.email,
            phone: data.phone ?? storedUser.phone ?? null,
            avatar: data.avatar ?? storedUser.avatar ?? null,
            role: data.role || storedUser.role,
            status: data.status || storedUser.status,
            emailVerified: Boolean(data.emailVerified),
          }
          saveStoredAppUser(nextUser)
        }
      } catch (error: any) {
        const status = error?.response?.status
        if (status === 401) {
          router.replace('/login')
          return
        }
        setProfileError(
          error?.response?.data?.message || error.message || 'Could not load account settings',
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadProfile()

    return () => {
      cancelled = true
    }
  }, [router])

  async function handleProfileSubmit(event: React.FormEvent) {
    event.preventDefault()
    setProfileSaving(true)
    setProfileError(null)
    setProfileNotice(null)

    try {
      const response = await updateProfile({
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        phone: profile.phone.trim() || null,
        avatar: profile.avatar.trim() || null,
      })

      if (!response?.success) {
        throw new Error(response?.message || 'Failed to update profile')
      }

      const updated = response.data
      setProfile({
        firstName: updated.firstName || '',
        lastName: updated.lastName || '',
        phone: updated.phone || '',
        avatar: updated.avatar || '',
      })
      setEmail(updated.email || email)
      setEmailVerified(Boolean(updated.emailVerified))

      const storedUser = getStoredAppUser()
      if (storedUser) {
        saveStoredAppUser({
          ...storedUser,
          firstName: updated.firstName || storedUser.firstName,
          lastName: updated.lastName || storedUser.lastName,
          email: updated.email || storedUser.email,
          phone: updated.phone ?? storedUser.phone ?? null,
          avatar: updated.avatar ?? storedUser.avatar ?? null,
          role: updated.role || storedUser.role,
          status: updated.status || storedUser.status,
          emailVerified: Boolean(updated.emailVerified),
        })
      }

      setProfileNotice({
        type: 'success',
        message: 'Profile updated successfully.',
      })
    } catch (error: any) {
      setProfileNotice(null)
      setProfileError(
        error?.response?.data?.message || error.message || 'Failed to update profile',
      )
    } finally {
      setProfileSaving(false)
    }
  }

  async function handlePasswordSubmit(event: React.FormEvent) {
    event.preventDefault()
    setPasswordError(null)
    setPasswordNotice(null)

    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.')
      return
    }

    setPasswordSaving(true)

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (error) {
        throw error
      }

      setNewPassword('')
      setConfirmPassword('')
      setPasswordNotice({
        type: 'success',
        message: 'Password updated successfully.',
      })
    } catch (error: any) {
      setPasswordNotice(null)
      setPasswordError(error?.message || 'Failed to update password')
    } finally {
      setPasswordSaving(false)
    }
  }

  async function resendVerificationEmail() {
    if (!email) {
      setVerificationError('No account email is available.')
      return
    }

    setVerificationSending(true)
    setVerificationError(null)
    setVerificationNotice(null)

    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent('/dashboard/settings?verification=sent')}`
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: redirectTo },
      })

      if (error) {
        throw error
      }

      setVerificationNotice({
        type: 'success',
        message: `Verification email sent to ${email}.`,
      })
    } catch (error: any) {
      setVerificationNotice(null)
      setVerificationError(error?.message || 'Failed to send verification email')
    } finally {
      setVerificationSending(false)
    }
  }

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await clearSupabaseSession()
      router.replace('/login')
    } finally {
      setSigningOut(false)
    }
  }

  const noticeClass = (type: Exclude<NoticeState, null>['type']) =>
    type === 'success'
      ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
      : 'border-destructive/20 bg-destructive/10 text-destructive'

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Loader2 className="size-5 animate-spin text-primary" />
        <p className="mt-3 text-sm text-muted-foreground">Loading account settings...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-primary">Account</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight">Account settings</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Manage your profile, password, and email verification from one place.
          </p>
        </div>
        <Button variant="outline" render={<Link href="/dashboard" />}>
          Back to dashboard
          <ArrowRight className="size-4" />
        </Button>
      </div>

      {!emailVerified && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">Your email is not verified yet.</p>
              <p className="mt-1 text-sm">
                Verification is required for recovery links and account updates to work reliably.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={resendVerificationEmail}
              disabled={verificationSending}
              data-icon="inline-start"
            >
              {verificationSending ? <Loader2 className="size-4 animate-spin" /> : <MailCheck className="size-4" />}
              Resend verification
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <UserRound className="size-4 text-primary" />
              Profile
            </CardTitle>
            <CardDescription>Update your name, phone number, and avatar URL.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <form className="space-y-4" onSubmit={handleProfileSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First name</Label>
                  <Input
                    id="firstName"
                    value={profile.firstName}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, firstName: event.target.value }))
                    }
                    autoComplete="given-name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input
                    id="lastName"
                    value={profile.lastName}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, lastName: event.target.value }))
                    }
                    autoComplete="family-name"
                    required
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" value={email} readOnly />
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className="size-3.5" />
                    {emailVerified ? 'Verified email' : 'Unverified email'}
                  </div>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="phone">Phone number</Label>
                  <Input
                    id="phone"
                    value={profile.phone}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, phone: event.target.value }))
                    }
                    autoComplete="tel"
                    placeholder="+234..."
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="avatar">Avatar URL</Label>
                  <Input
                    id="avatar"
                    value={profile.avatar}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, avatar: event.target.value }))
                    }
                    placeholder="https://..."
                  />
                </div>
              </div>

              {profileError && <p className="text-sm text-destructive">{profileError}</p>}
              {profileNotice && (
                <p className={`rounded-lg border px-3 py-2 text-sm ${noticeClass(profileNotice.type)}`}>
                  {profileNotice.message}
                </p>
              )}

              <Button type="submit" disabled={profileSaving} data-icon="inline-start">
                {profileSaving ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                {profileSaving ? 'Saving...' : 'Save profile'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="size-4 text-primary" />
                Password
              </CardTitle>
              <CardDescription>Change your password without leaving your account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <form className="space-y-4" onSubmit={handlePasswordSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                  />
                </div>

                {passwordError && <p className="text-sm text-destructive">{passwordError}</p>}
                {passwordNotice && (
                  <p className={`rounded-lg border px-3 py-2 text-sm ${noticeClass(passwordNotice.type)}`}>
                    {passwordNotice.message}
                  </p>
                )}

                <Button type="submit" disabled={passwordSaving} data-icon="inline-start">
                  {passwordSaving ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
                  {passwordSaving ? 'Updating...' : 'Change password'}
                </Button>
              </form>

              <Separator />

              <div className="space-y-2">
                <p className="text-sm font-medium">Need to recover access?</p>
                <p className="text-sm text-muted-foreground">
                  Use the password recovery flow if you are signed out or lost access to your current password.
                </p>
                <Button variant="outline" render={<Link href="/forgot-password" />}>
                  Open recovery flow
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <MailCheck className="size-4 text-primary" />
                Email verification
              </CardTitle>
              <CardDescription>Verify your email so recovery and order alerts work properly.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center justify-between gap-3 rounded-lg border px-3 py-3">
                <div>
                  <p className="text-sm font-medium">{email || 'No email found'}</p>
                  <p className="text-xs text-muted-foreground">
                    {emailVerified ? 'Verified' : 'Verification pending'}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={resendVerificationEmail}
                  disabled={verificationSending || emailVerified}
                  data-icon="inline-start"
                >
                  {verificationSending ? <Loader2 className="size-4 animate-spin" /> : <MailCheck className="size-4" />}
                  Resend email
                </Button>
              </div>

              {verificationError && <p className="text-sm text-destructive">{verificationError}</p>}
              {verificationNotice && (
                <p className={`rounded-lg border px-3 py-2 text-sm ${noticeClass(verificationNotice.type)}`}>
                  {verificationNotice.message}
                </p>
              )}

              <Button variant="outline" render={<Link href="/verify-email" />}>
                Open verification page
                <ArrowRight className="size-4" />
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle className="flex items-center gap-2">
                <LogOut className="size-4 text-primary" />
                Session
              </CardTitle>
              <CardDescription>Sign out from this device and clear stored customer session state.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleSignOut}
                disabled={signingOut}
                data-icon="inline-start"
              >
                {signingOut ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
                {signingOut ? 'Signing out...' : 'Sign out'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

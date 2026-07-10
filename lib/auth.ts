import type { Session, User as SupabaseUser } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

export type AppUser = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string | null
  avatar?: string | null
  role: string
  status: string
  emailVerified: boolean
}

const AUTH_STATE_EVENT = 'omooba-auth-changed'

export function isAdminUser(user: Pick<AppUser, 'role'> | null | undefined) {
  return user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
}

export function getPostAuthRedirect(user: Pick<AppUser, 'role'> | null | undefined) {
  return isAdminUser(user) ? '/admin' : '/dashboard'
}

const authPasswordHashPlaceholder = 'supabase-auth'

function namesFromSupabaseUser(user: SupabaseUser) {
  const fullName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split('@')[0] ||
    'Customer'
  const [firstName, ...rest] = String(fullName).trim().split(/\s+/)

  return {
    firstName: user.user_metadata?.firstName || user.user_metadata?.first_name || firstName || 'Customer',
    lastName: user.user_metadata?.lastName || user.user_metadata?.last_name || rest.join(' ') || 'Account',
  }
}

export async function getOrCreateUserProfile(user: SupabaseUser): Promise<AppUser> {
  const { data: existingProfile, error: fetchError } = await supabase
    .from('User')
    .select('id, firstName, lastName, email, phone, avatar, role, status, emailVerified')
    .eq('id', user.id)
    .maybeSingle()

  if (fetchError) {
    throw fetchError
  }

  if (existingProfile) {
    return existingProfile as AppUser
  }

  const { firstName, lastName } = namesFromSupabaseUser(user)
  const { data: insertedProfile, error: insertError } = await supabase
    .from('User')
    .insert({
      id: user.id,
      firstName,
      lastName,
      email: user.email,
      avatar: user.user_metadata?.avatar_url || null,
      passwordHash: authPasswordHashPlaceholder,
      emailVerified: Boolean(user.email_confirmed_at),
    })
    .select('id, firstName, lastName, email, phone, avatar, role, status, emailVerified')
    .single()

  if (insertError) {
    throw insertError
  }

  return insertedProfile as AppUser
}

export async function persistSupabaseSession(session: Session) {
  const profile = await getOrCreateUserProfile(session.user)

  localStorage.setItem('token', session.access_token)
  localStorage.setItem('user', JSON.stringify(profile))
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_STATE_EVENT))
  }

  return profile
}

export function saveStoredAppUser(profile: AppUser) {
  localStorage.setItem('user', JSON.stringify(profile))
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_STATE_EVENT))
  }
}

export function getStoredAppUser() {
  const storedUser = localStorage.getItem('user')

  if (!storedUser) {
    return null
  }

  try {
    return JSON.parse(storedUser) as AppUser
  } catch {
    localStorage.removeItem('user')
    return null
  }
}

export async function ensureSupabaseSession() {
  const { data, error } = await supabase.auth.getSession()

  if (error) {
    throw error
  }

  if (!data.session) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    return null
  }

  try {
    const profile = await persistSupabaseSession(data.session)

    return {
      session: data.session,
      profile,
    }
  } catch (profileError) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(AUTH_STATE_EVENT))
    }

    throw profileError
  }
}

export async function clearSupabaseSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  await supabase.auth.signOut()
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_STATE_EVENT))
  }
}

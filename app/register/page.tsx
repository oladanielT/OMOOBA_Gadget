import { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { RegisterForm } from '@/components/auth/register-form'

export const metadata: Metadata = {
  title: 'Create Account — OMOOBA',
  description: 'Create a new account.',
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center py-12">
        <RegisterForm />
      </main>
      <SiteFooter />
    </div>
  )
}

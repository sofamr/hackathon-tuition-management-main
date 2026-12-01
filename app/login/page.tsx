import type { Metadata } from 'next'
import { AuthLayout } from '@/components/auth/auth-layout'
import { LoginForm } from '@/components/auth/login-form'
import { parseRole } from '@/lib/role'

export const metadata: Metadata = { title: 'Log in · TutorTrack' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams
  return (
    <AuthLayout title="Welcome back" description="Log in to your teacher or student account.">
      <LoginForm initialRole={parseRole(role)} />
    </AuthLayout>
  )
}

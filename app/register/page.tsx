import type { Metadata } from 'next'
import { AuthLayout } from '@/components/auth/auth-layout'
import { RegisterForm } from '@/components/auth/register-form'
import { parseRole } from '@/lib/role'

export const metadata: Metadata = { title: 'Create account · TutorTrack' }

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams
  return (
    <AuthLayout
      title="Create your account"
      description="Choose a teacher or student account to get started with TutorTrack."
    >
      <RegisterForm initialRole={parseRole(role)} />
    </AuthLayout>
  )
}

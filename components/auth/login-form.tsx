'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { RoleToggle, type Role } from './role-toggle'
import { Field, PrimaryButton, TextInput } from '@/components/shared/form-field'

export function LoginForm({ initialRole = 'teacher' }: { initialRole?: Role }) {
  const router = useRouter()
  const [role, setRole] = useState<Role>(initialRole)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const fd = new FormData(e.currentTarget)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          email: fd.get('email'),
          password: fd.get('password'),
          remember: fd.get('remember') === 'on',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Login failed.')
        setLoading(false)
        return
      }
      router.push(data.redirectTo)
      router.refresh()
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
      <RoleToggle value={role} onChange={(r) => { setRole(r); setError(null) }} />
      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {error}
        </p>
      )}
      <Field label="Email" id="email">
        <TextInput
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          key={role}
        />
      </Field>
      <Field label="Password" id="password">
        <TextInput
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          required
        />
      </Field>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" name="remember" className="size-4 rounded border-input accent-primary" defaultChecked />
        Keep me signed in
      </label>
      <PrimaryButton type="submit" className="h-11" disabled={loading}>
        {loading ? 'Signing in...' : `Log in as ${role}`}
      </PrimaryButton>
      <p className="text-center text-sm text-muted-foreground">
        New to TutorTrack?{' '}
        <Link href={`/register?role=${role}`} className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  )
}

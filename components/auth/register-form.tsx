'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { RoleToggle, type Role } from './role-toggle'
import { Field, PrimaryButton, SelectInput, TextInput } from '@/components/shared/form-field'
import { STATES } from '@/lib/data'

export function RegisterForm({ initialRole = 'teacher' }: { initialRole?: Role }) {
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
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          state: fd.get('state'),
          form: fd.get('form'),
          school: fd.get('school'),
          parentName: fd.get('parentName'),
          parentPhone: fd.get('parentPhone'),
          homeAddress: fd.get('homeAddress'),
          classCode: fd.get('classCode'),
          password: fd.get('password'),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not create account.')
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
      <Field label="Full name" id="name">
        <TextInput id="name" name="name" autoComplete="name" placeholder="e.g. Nurul Izzah binti Kamal" required />
      </Field>
      <Field label="Email" id="reg-email">
        <TextInput id="reg-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone" id="phone">
          <TextInput id="phone" name="phone" type="tel" autoComplete="tel" placeholder="012-345 6789" required />
        </Field>
        {role === 'teacher' ? (
          <Field label="State" id="state">
            <SelectInput id="state" name="state" defaultValue="Selangor">
              {STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </SelectInput>
          </Field>
        ) : (
          <Field label="Form" id="form">
            <SelectInput id="form" name="form" defaultValue="Form 5">
              {['Form 1', 'Form 2', 'Form 3', 'Form 4', 'Form 5'].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </SelectInput>
          </Field>
        )}
      </div>
      {role === 'student' && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="School" id="reg-school">
              <TextInput id="reg-school" name="school" placeholder="e.g. SMK Seri Bintang" required />
            </Field>
            <Field label="Class code (optional)" id="reg-class-code">
              <TextInput
                id="reg-class-code"
                name="classCode"
                placeholder="e.g. K7M3P9"
                className="uppercase tracking-wider"
              />
            </Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Parent / Guardian name" id="reg-parent-name">
              <TextInput id="reg-parent-name" name="parentName" placeholder="e.g. Kamal bin Hassan" required />
            </Field>
            <Field label="Parent phone" id="reg-parent-phone">
              <TextInput id="reg-parent-phone" name="parentPhone" type="tel" placeholder="012-987 6543" required />
            </Field>
          </div>
          <Field label="Home address" id="reg-address">
            <TextInput id="reg-address" name="homeAddress" placeholder="e.g. No 12, Jalan Maju, Cheras" required />
          </Field>
        </>
      )}
      <Field label="Password" id="reg-password">
        <TextInput id="reg-password" name="password" type="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" required />
      </Field>
      <label className="flex items-start gap-2 text-sm text-muted-foreground">
        <input type="checkbox" required className="mt-0.5 size-4 rounded border-input accent-primary" />
        <span>
          I agree to the{' '}
          <Link href="#" className="font-medium text-primary hover:underline">Terms</Link> and{' '}
          <Link href="#" className="font-medium text-primary hover:underline">Privacy Policy</Link> (PDPA 2010)
        </span>
      </label>
      <PrimaryButton type="submit" className="h-11" disabled={loading}>
        {loading ? 'Creating account...' : `Create ${role} account`}
      </PrimaryButton>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href={`/login?role=${role}`} className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </form>
  )
}

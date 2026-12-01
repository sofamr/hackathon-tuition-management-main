'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, BookOpen, Clock, KeyRound, MapPin, User } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { PrimaryButton, TextInput } from '@/components/shared/form-field'
import { formatRM, type ClassroomRecord } from '@/lib/data'

export function StudentClassesHub({ initialClasses }: { initialClasses: ClassroomRecord[] }) {
  const [classes, setClasses] = useState<ClassroomRecord[]>(initialClasses)
  const [code, setCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault()
    if (!code.trim()) return
    setJoining(true)
    setError(null)
    setSuccess(null)

    try {
      const res = await fetch('/api/classes/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not join class.')
        setJoining(false)
        return
      }
      setClasses((prev) => [data.classroom, ...prev])
      setSuccess(`Enrolled in ${data.classroom.name}!`)
      setCode('')
    } catch {
      setError('Network error while joining class.')
    } finally {
      setJoining(false)
    }
  }

  return (
    <>
      <Card className="mb-6 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">Join a tuition class</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Enter the 6-character class code given by your teacher to access attendance, materials, and fee records.
            </p>
          </div>
          <form onSubmit={handleJoin} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <label htmlFor="join-class-code" className="sr-only">Class code</label>
              <TextInput
                id="join-class-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Enter class code (e.g. K7M3P9)"
                className="pl-9 font-mono uppercase tracking-wider sm:w-64"
                required
              />
            </div>
            <PrimaryButton type="submit" disabled={joining}>
              {joining ? 'Joining...' : 'Join class'}
            </PrimaryButton>
          </form>
        </div>
        {error && (
          <p role="alert" className="mt-3 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="mt-3 rounded-xl border border-success/30 bg-success/10 px-3.5 py-2 text-sm text-success">
            {success}
          </p>
        )}
      </Card>

      {classes.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-2 p-12 text-center">
          <BookOpen className="size-10 text-muted-foreground/50" aria-hidden="true" />
          <h3 className="text-base font-semibold text-foreground">No classes enrolled yet</h3>
          <p className="max-w-md text-sm text-muted-foreground">
            Ask your tuition teacher for their class code and enter it above to join your first class.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {classes.map((cls) => (
            <Card key={cls.id} className="flex flex-col p-5 transition-shadow hover:shadow-md sm:p-6">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                    {cls.subject}
                  </span>
                  <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                    {cls.formLevel} · {cls.classType}
                  </span>
                </div>
                <span className="rounded-lg border border-border bg-muted/60 px-2 py-0.5 font-mono text-xs font-semibold text-muted-foreground">
                  {cls.code}
                </span>
              </div>

              <h2 className="mt-4 text-lg font-semibold text-foreground">{cls.name}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <User className="size-3.5" aria-hidden="true" /> {cls.teacherName}
              </p>

              <div className="mt-4 flex flex-col gap-1.5 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{formatRM(cls.monthlyFee)} / month</span>
                {cls.scheduleText && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-3.5" aria-hidden="true" /> {cls.scheduleText}
                  </span>
                )}
                {cls.venue && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-3.5" aria-hidden="true" /> {cls.venue}
                  </span>
                )}
              </div>

              <div className="mt-auto pt-5">
                <Link
                  href={`/student/classes/${cls.id}`}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
                >
                  Open class dashboard <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}

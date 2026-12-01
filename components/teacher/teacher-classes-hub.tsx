'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Check, Clock, Copy, KeyRound, MapPin, Plus, Users, X } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { Field, PrimaryButton, SecondaryButton, SelectInput, TextInput } from '@/components/shared/form-field'
import { formatRM, type ClassroomRecord } from '@/lib/data'

const FORMS = ['Form 1', 'Form 2', 'Form 3', 'Form 4', 'Form 5', 'Form 1 – 3', 'Form 4 & 5']
const SUBJECTS = ['Mathematics', 'Add Maths', 'Physics', 'Chemistry', 'Biology', 'Science', 'English', 'Bahasa Melayu']

export function TeacherClassesHub({ initialClasses }: { initialClasses: ClassroomRecord[] }) {
  const [classes, setClasses] = useState<ClassroomRecord[]>(initialClasses)
  const [showModal, setShowModal] = useState(false)
  const [createdBanner, setCreatedBanner] = useState<ClassroomRecord | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000)
    } catch {
      // clipboard unavailable
    }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const fd = new FormData(e.currentTarget)

    try {
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'),
          subject: fd.get('subject'),
          formLevel: fd.get('formLevel'),
          classType: fd.get('classType'),
          monthlyFee: Number(fd.get('monthlyFee')),
          scheduleText: fd.get('scheduleText'),
          venue: fd.get('venue'),
          description: fd.get('description'),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Failed to create class.')
        setSubmitting(false)
        return
      }
      setClasses((prev) => [data.classroom, ...prev])
      setCreatedBanner(data.classroom)
      setShowModal(false)
      e.currentTarget.reset()
    } catch {
      setError('Network error while creating class.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {createdBanner && (
        <Card className="mb-6 border-primary/30 bg-primary/5 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Class created</p>
              <h2 className="mt-1 text-lg font-semibold text-foreground">{createdBanner.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Share this class code with your students so they can enroll from their student portal:
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-card px-4 py-2.5 shadow-sm">
                <KeyRound className="size-4 text-primary" aria-hidden="true" />
                <span className="font-mono text-lg font-bold tracking-widest text-foreground">{createdBanner.code}</span>
              </div>
              <SecondaryButton type="button" onClick={() => copyCode(createdBanner.code)}>
                {copiedCode === createdBanner.code ? (
                  <>
                    <Check className="size-4 text-success" aria-hidden="true" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-4" aria-hidden="true" /> Copy code
                  </>
                )}
              </SecondaryButton>
              <Link
                href={`/teacher/classes/${createdBanner.id}`}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                Open dashboard <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Card>
      )}

      {classes.length === 0 ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="p-6 sm:p-8 lg:col-span-3">
            <h2 className="text-lg font-semibold text-foreground">Create your first tuition class</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Set up a group or personal tuition class. You will immediately get a unique class code to share with students.
            </p>
            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
                {error}
              </p>
            )}
            <form onSubmit={handleCreate} className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Class name" id="inline-cls-name" className="sm:col-span-2">
                <TextInput id="inline-cls-name" name="name" placeholder="e.g. SPM Add Maths — Group A" required />
              </Field>
              <Field label="Subject" id="inline-cls-subject">
                <SelectInput id="inline-cls-subject" name="subject" defaultValue="Add Maths">
                  {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                </SelectInput>
              </Field>
              <Field label="Form level" id="inline-cls-form">
                <SelectInput id="inline-cls-form" name="formLevel" defaultValue="Form 5">
                  {FORMS.map((f) => <option key={f}>{f}</option>)}
                </SelectInput>
              </Field>
              <Field label="Class type" id="inline-cls-type">
                <SelectInput id="inline-cls-type" name="classType" defaultValue="Group">
                  <option value="Group">Group</option>
                  <option value="Personal">Personal (1-to-1)</option>
                </SelectInput>
              </Field>
              <Field label="Monthly fee (RM)" id="inline-cls-fee">
                <TextInput id="inline-cls-fee" name="monthlyFee" type="number" min={0} step={10} defaultValue={150} required />
              </Field>
              <Field label="Schedule" id="inline-cls-schedule">
                <TextInput id="inline-cls-schedule" name="scheduleText" placeholder="e.g. Tue & Thu, 4:00 PM – 6:00 PM" />
              </Field>
              <Field label="Venue / Link" id="inline-cls-venue">
                <TextInput id="inline-cls-venue" name="venue" placeholder="e.g. Bilik Tuisyen A / Google Meet" />
              </Field>
              <Field label="Description (optional)" id="inline-cls-desc" className="sm:col-span-2">
                <TextInput id="inline-cls-desc" name="description" placeholder="Topics covered, expectations, or materials needed" />
              </Field>
              <div className="sm:col-span-2">
                <PrimaryButton type="submit" className="h-11 w-full sm:w-auto" disabled={submitting}>
                  <Plus className="size-4" aria-hidden="true" />
                  {submitting ? 'Creating class...' : 'Create class & generate class code'}
                </PrimaryButton>
              </div>
            </form>
          </Card>

          <Card className="flex flex-col justify-between bg-muted/40 p-6 sm:p-8 lg:col-span-2">
            <div>
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <KeyRound className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold">How the class code system works</h3>
              <ol className="mt-4 flex flex-col gap-3 text-sm text-muted-foreground">
                <li><strong className="text-foreground">1. Create a class</strong> with your subject, schedule, and monthly fee.</li>
                <li><strong className="text-foreground">2. Share the 6-character code</strong> with your students or parents via WhatsApp.</li>
                <li><strong className="text-foreground">3. Students join on their dashboard</strong> and appear directly in your class roster, attendance grid, and fee tracker.</li>
              </ol>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">
              You can create as many group or personal classes as you teach.
            </p>
          </Card>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Showing {classes.length} {classes.length === 1 ? 'class' : 'classes'}. Click a class card to open its dashboard.
            </p>
            <PrimaryButton type="button" onClick={() => { setError(null); setShowModal(true) }}>
              <Plus className="size-4" aria-hidden="true" /> Create class
            </PrimaryButton>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {classes.map((cls) => (
              <Card key={cls.id} className="flex flex-col p-5 transition-shadow hover:shadow-md sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      {cls.subject}
                    </span>
                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      {cls.formLevel} · {cls.classType}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(cls.code)}
                    title="Copy class code"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/60 px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-foreground hover:bg-muted"
                  >
                    {cls.code}
                    {copiedCode === cls.code ? (
                      <Check className="size-3 text-success" aria-hidden="true" />
                    ) : (
                      <Copy className="size-3 text-muted-foreground" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <h2 className="mt-4 text-lg font-semibold text-foreground">{cls.name}</h2>
                {cls.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{cls.description}</p>
                )}

                <div className="mt-4 flex flex-col gap-1.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Users className="size-3.5" aria-hidden="true" />
                    {cls.studentCount} {cls.studentCount === 1 ? 'student' : 'students'} enrolled · {formatRM(cls.monthlyFee)}/mo
                  </span>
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
                    href={`/teacher/classes/${cls.id}`}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
                  >
                    Open class dashboard <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 p-4 backdrop-blur-sm sm:items-center" onClick={() => setShowModal(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-class-title"
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 id="create-class-title" className="text-lg font-semibold">Create a new class</h2>
                <p className="text-sm text-muted-foreground">A unique shareable class code will be generated automatically.</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => setShowModal(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <form onSubmit={handleCreate} className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Class name" id="modal-cls-name" className="sm:col-span-2">
                <TextInput id="modal-cls-name" name="name" placeholder="e.g. Form 4 Physics — Weekend" required autoFocus />
              </Field>
              <Field label="Subject" id="modal-cls-subject">
                <SelectInput id="modal-cls-subject" name="subject" defaultValue="Mathematics">
                  {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                </SelectInput>
              </Field>
              <Field label="Form level" id="modal-cls-form">
                <SelectInput id="modal-cls-form" name="formLevel" defaultValue="Form 4">
                  {FORMS.map((f) => <option key={f}>{f}</option>)}
                </SelectInput>
              </Field>
              <Field label="Class type" id="modal-cls-type">
                <SelectInput id="modal-cls-type" name="classType" defaultValue="Group">
                  <option value="Group">Group</option>
                  <option value="Personal">Personal (1-to-1)</option>
                </SelectInput>
              </Field>
              <Field label="Monthly fee (RM)" id="modal-cls-fee">
                <TextInput id="modal-cls-fee" name="monthlyFee" type="number" min={0} step={10} defaultValue={150} required />
              </Field>
              <Field label="Schedule" id="modal-cls-schedule">
                <TextInput id="modal-cls-schedule" name="scheduleText" placeholder="Sat, 9:00 AM – 11:00 AM" />
              </Field>
              <Field label="Venue / Link" id="modal-cls-venue">
                <TextInput id="modal-cls-venue" name="venue" placeholder="Bilik Tuisyen A" />
              </Field>
              <Field label="Description (optional)" id="modal-cls-desc" className="sm:col-span-2">
                <TextInput id="modal-cls-desc" name="description" placeholder="Short class notes for students" />
              </Field>
              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <SecondaryButton type="button" onClick={() => setShowModal(false)}>Cancel</SecondaryButton>
                <PrimaryButton type="submit" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create class'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

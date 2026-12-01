'use client'

import { useState } from 'react'
import { MapPin, Phone, Plus, Search, X } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { Avatar } from '@/components/shared/avatar'
import { StatusBadge } from '@/components/shared/status-badge'
import { Field, PrimaryButton, SecondaryButton, SelectInput, TextInput } from '@/components/shared/form-field'
import { formatDate, formatRM, type Student } from '@/lib/data'

const FORMS = ['Form 1', 'Form 2', 'Form 3', 'Form 4', 'Form 5']

export function StudentManager({
  classroomId,
  initialStudents,
}: {
  classroomId: number
  initialStudents: Student[]
}) {
  const [list, setList] = useState<Student[]>(initialStudents)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState('All')
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const visible = list.filter(
    (s) =>
      (form === 'All' || s.form === form) &&
      (s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.school.toLowerCase().includes(query.toLowerCase()) ||
        s.homeAddress.toLowerCase().includes(query.toLowerCase())),
  )

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const fd = new FormData(e.currentTarget)

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classroomId,
          name: fd.get('name'),
          form: fd.get('form'),
          school: fd.get('school'),
          subjects: fd.get('subjects'),
          personalPhone: fd.get('personalPhone'),
          parentName: fd.get('parentName'),
          parentPhone: fd.get('parentPhone'),
          homeAddress: fd.get('homeAddress'),
          monthlyFee: Number(fd.get('fee')),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not save student.')
        setSaving(false)
        return
      }
      setList((prev) => [data.student, ...prev])
      setOpen(false)
    } catch {
      setError('Network error while saving student.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(student: Student) {
    const nextActive = !student.active
    setList((prev) => prev.map((s) => (s.id === student.id ? { ...s, active: nextActive } : s)))
    const res = await fetch(`/api/students/${student.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ classroomId, active: nextActive }),
    })
    if (!res.ok) {
      setList((prev) => prev.map((s) => (s.id === student.id ? { ...s, active: student.active } : s)))
    }
  }

  return (
    <>
      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="student-search" className="sr-only">Search students</label>
            <TextInput id="student-search" placeholder="Search by name, school, or address" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
          </div>
          <label htmlFor="form-filter" className="sr-only">Filter by form</label>
          <SelectInput id="form-filter" value={form} onChange={(e) => setForm(e.target.value)} className="sm:w-36">
            <option value="All">All forms</option>
            {FORMS.map((f) => <option key={f}>{f}</option>)}
          </SelectInput>
          <PrimaryButton type="button" onClick={() => { setError(null); setOpen(true) }}>
            <Plus className="size-4" aria-hidden="true" /> Add student
          </PrimaryButton>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Student</th>
                <th scope="col" className="px-4 py-3 font-medium">Subjects</th>
                <th scope="col" className="px-4 py-3 font-medium">Contacts & Address</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Monthly fee</th>
                <th scope="col" className="px-4 py-3 font-medium">Joined</th>
                <th scope="col" className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((s) => (
                <tr key={s.id} className="hover:bg-muted/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.name} />
                      <div className="min-w-0">
                        <p className="font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.form} · {s.school}</p>
                        {s.personalPhone && (
                          <p className="text-xs text-muted-foreground tabular-nums">Student: {s.personalPhone}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {s.subjects.map((sub) => (
                        <span key={sub} className="rounded-md bg-muted px-2 py-0.5 text-xs text-foreground">{sub}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p>{s.parentName} <span className="text-xs text-muted-foreground tabular-nums">({s.parentPhone})</span></p>
                    {s.homeAddress && (
                      <p className="mt-0.5 flex items-start gap-1 text-xs text-muted-foreground">
                        <MapPin className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                        <span className="line-clamp-2 max-w-xs">{s.homeAddress}</span>
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">{formatRM(s.monthlyFee)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatDate(s.joined)}</td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleStatus(s)}
                      title="Click to toggle active status"
                      className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <StatusBadge status={s.active ? 'Active' : 'Inactive'} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="divide-y divide-border md:hidden">
          {visible.map((s) => (
            <li key={s.id} className="flex flex-col gap-3 p-4">
              <div className="flex items-center gap-3">
                <Avatar name={s.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.form} · {s.school}</p>
                </div>
                <button type="button" onClick={() => toggleStatus(s)}>
                  <StatusBadge status={s.active ? 'Active' : 'Inactive'} />
                </button>
              </div>
              {s.homeAddress && (
                <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> {s.homeAddress}
                </p>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Phone className="size-3.5" aria-hidden="true" /> {s.parentPhone}
                </span>
                <span className="font-medium tabular-nums">{formatRM(s.monthlyFee)}/mo</span>
              </div>
            </li>
          ))}
        </ul>
        {visible.length === 0 && <p className="p-10 text-center text-sm text-muted-foreground">No students found.</p>}
        <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
          Showing {visible.length} of {list.length} students
        </p>
      </Card>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 p-4 backdrop-blur-sm sm:items-center" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-student-title"
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 id="add-student-title" className="text-lg font-semibold">Add new student</h2>
                <p className="text-sm text-muted-foreground">Enter the student, guardian, and address details.</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <form onSubmit={handleAdd} className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" id="new-name" className="sm:col-span-2">
                <TextInput id="new-name" name="name" required autoFocus placeholder="e.g. Hannah Lee Su Ying" />
              </Field>
              <Field label="Form" id="new-form">
                <SelectInput id="new-form" name="form" defaultValue="Form 4">
                  {FORMS.map((f) => <option key={f}>{f}</option>)}
                </SelectInput>
              </Field>
              <Field label="Monthly fee (RM)" id="new-fee">
                <TextInput id="new-fee" name="fee" type="number" min={0} step={10} defaultValue={180} required />
              </Field>
              <Field label="School" id="new-school" className="sm:col-span-2">
                <TextInput id="new-school" name="school" required placeholder="e.g. SMK Seri Bintang" />
              </Field>
              <Field label="Subjects" id="new-subjects" className="sm:col-span-2">
                <TextInput id="new-subjects" name="subjects" placeholder="Mathematics, Physics" required />
              </Field>
              <Field label="Personal phone (optional)" id="new-personal-phone">
                <TextInput id="new-personal-phone" name="personalPhone" type="tel" placeholder="011-2345 6789" />
              </Field>
              <Field label="Parent name" id="new-parent">
                <TextInput id="new-parent" name="parentName" placeholder="e.g. Lee Mei Ling" required />
              </Field>
              <Field label="Parent phone" id="new-phone" className="sm:col-span-2">
                <TextInput id="new-phone" name="parentPhone" type="tel" placeholder="012-345 6789" required />
              </Field>
              <Field label="Home address" id="new-address" className="sm:col-span-2">
                <TextInput id="new-address" name="homeAddress" placeholder="No 10, Jalan Bahagia, Cheras, Kuala Lumpur" required />
              </Field>
              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <SecondaryButton type="button" onClick={() => setOpen(false)}>Cancel</SecondaryButton>
                <PrimaryButton type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save student'}</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

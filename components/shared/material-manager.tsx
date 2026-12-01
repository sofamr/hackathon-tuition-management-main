'use client'

import { useState } from 'react'
import { BookOpen, ExternalLink, FileUp, Search, Trash2 } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { Field, PrimaryButton, SecondaryButton, SelectInput, TextInput } from '@/components/shared/form-field'
import { formatDate, type MaterialRecord } from '@/lib/data'

const SUBJECTS = ['All', 'Mathematics', 'Add Maths', 'Physics', 'Chemistry', 'Biology', 'Science', 'English', 'Bahasa Melayu']
const FORMS = ['All Forms', 'Form 1 – 3', 'Form 4', 'Form 5']

export function MaterialManager({
  mode,
  classroomId,
  initialMaterials,
}: {
  mode: 'teacher' | 'student'
  classroomId: number
  initialMaterials: MaterialRecord[]
}) {
  const [list, setList] = useState<MaterialRecord[]>(initialMaterials)
  const [subject, setSubject] = useState('All')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const visible = list.filter(
    (m) =>
      (subject === 'All' || m.subject === subject) &&
      (m.uploadName.toLowerCase().includes(query.toLowerCase()) ||
        m.description.toLowerCase().includes(query.toLowerCase())),
  )

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const fd = new FormData(e.currentTarget)
    fd.set('classroomId', String(classroomId))

    try {
      const res = await fetch('/api/materials', {
        method: 'POST',
        body: fd,
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not upload material.')
        setSubmitting(false)
        return
      }
      setList((prev) => [data.material, ...prev])
      setOpen(false)
    } catch {
      setError('Network error while uploading material.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    setList((prev) => prev.filter((m) => m.id !== id))
    await fetch(`/api/materials?id=${id}`, { method: 'DELETE' })
  }

  return (
    <>
      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="mat-search" className="sr-only">Search study materials</label>
            <TextInput id="mat-search" placeholder="Search notes or worksheets" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
          </div>
          <SelectInput aria-label="Filter by subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="sm:w-44">
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All subjects' : s}</option>
            ))}
          </SelectInput>
          {mode === 'teacher' && (
            <PrimaryButton type="button" onClick={() => { setError(null); setOpen(true) }}>
              <FileUp className="size-4" aria-hidden="true" /> Upload material
            </PrimaryButton>
          )}
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
          {visible.map((m) => (
            <div key={m.id} className="flex flex-col justify-between rounded-xl border border-border bg-card p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                    {m.subject} · {m.formLevel}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatDate(m.uploadDate)}</span>
                </div>
                <h3 className="mt-3 font-semibold text-foreground">{m.uploadName}</h3>
                {m.description && <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                {m.fileUrl ? (
                  <a
                    href={m.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    Open resource <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">Distributed in class</span>
                )}
                {mode === 'teacher' && (
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    aria-label={`Delete ${m.uploadName}`}
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {visible.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center gap-2 py-10 text-center">
              <BookOpen className="size-8 text-muted-foreground/50" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">No study materials found.</p>
            </div>
          )}
        </div>
      </Card>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 p-4 backdrop-blur-sm sm:items-center" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-mat-title"
            className="w-full max-w-lg rounded-2xl bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="upload-mat-title" className="text-lg font-semibold">Upload study material</h2>
            <p className="text-sm text-muted-foreground">Share notes, worksheets, or past-year drills with students.</p>
            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <form onSubmit={handleAdd} className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Title / Upload name" id="mat-title" className="sm:col-span-2">
                <TextInput id="mat-title" name="uploadName" placeholder="e.g. SPM Add Maths Chapter 4 Notes" required />
              </Field>
              <Field label="Subject" id="mat-subject">
                <SelectInput id="mat-subject" name="subject" defaultValue="Add Maths">
                  {SUBJECTS.filter((s) => s !== 'All').map((s) => <option key={s}>{s}</option>)}
                </SelectInput>
              </Field>
              <Field label="Form level" id="mat-form">
                <SelectInput id="mat-form" name="formLevel" defaultValue="Form 5">
                  {FORMS.map((f) => <option key={f}>{f}</option>)}
                </SelectInput>
              </Field>
              <Field label="Description" id="mat-desc" className="sm:col-span-2">
                <TextInput id="mat-desc" name="description" placeholder="Brief summary of topics covered" />
              </Field>
              <Field label="Upload file (optional)" id="mat-file" className="sm:col-span-2">
                <input
                  id="mat-file"
                  name="file"
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,image/*"
                  className="block w-full rounded-xl border border-input bg-card px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-primary"
                />
              </Field>
              <Field label="Or external link (optional)" id="mat-url" className="sm:col-span-2">
                <TextInput id="mat-url" name="fileUrl" type="url" placeholder="https://drive.google.com/..." />
              </Field>
              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <SecondaryButton type="button" onClick={() => setOpen(false)}>Cancel</SecondaryButton>
                <PrimaryButton type="submit" disabled={submitting}>{submitting ? 'Uploading...' : 'Save material'}</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

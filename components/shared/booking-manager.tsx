'use client'

import { useState } from 'react'
import { CalendarPlus, Check, Clock, X } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { Avatar } from '@/components/shared/avatar'
import { StatusBadge } from '@/components/shared/status-badge'
import { Field, PrimaryButton, SecondaryButton, SelectInput, TextInput } from '@/components/shared/form-field'
import { formatRM, type BookingRecord, type BookingStatus } from '@/lib/data'

const SUBJECTS = ['Mathematics', 'Add Maths', 'Physics', 'Chemistry', 'Biology', 'Science', 'English', 'Bahasa Melayu']

export function BookingManager({
  mode,
  classroomId,
  initialBookings,
  studentCode,
}: {
  mode: 'teacher' | 'student'
  classroomId: number
  initialBookings: BookingRecord[]
  studentCode?: string
}) {
  const [list, setList] = useState<BookingRecord[]>(initialBookings)
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All')
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const visible = list.filter((b) => statusFilter === 'All' || b.status === statusFilter)

  async function handleRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const fd = new FormData(e.currentTarget)
    const durationMins = Number(fd.get('durationMins') ?? 60)
    const price = durationMins === 90 ? 90 : durationMins === 120 ? 115 : 60

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classroomId,
          studentCode,
          datetime: fd.get('datetime'),
          subject: fd.get('subject'),
          durationMins,
          price,
          notes: fd.get('notes'),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not request slot.')
        setSubmitting(false)
        return
      }
      setList((prev) => [data.booking, ...prev])
      setOpen(false)
    } catch {
      setError('Network error while booking slot.')
    } finally {
      setSubmitting(false)
    }
  }

  async function updateBooking(id: number, status: BookingStatus) {
    setList((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)))
    await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
  }

  return (
    <>
      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-center gap-3">
            <SelectInput
              aria-label="Filter bookings by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | BookingStatus)}
              className="w-44"
            >
              <option value="All">All requests</option>
              <option value="Requested">Requested</option>
              <option value="Approved">Approved</option>
              <option value="Completed">Completed</option>
              <option value="Declined">Declined</option>
            </SelectInput>
          </div>
          {mode === 'student' && (
            <PrimaryButton type="button" onClick={() => { setError(null); setOpen(true) }}>
              <CalendarPlus className="size-4" aria-hidden="true" /> Request personal slot
            </PrimaryButton>
          )}
        </div>

        <div className="divide-y divide-border">
          {visible.map((b) => {
            const dt = new Date(b.datetime)
            const dateStr = Number.isNaN(dt.getTime())
              ? b.datetime
              : dt.toLocaleString('en-MY', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
            return (
              <div key={b.id} className="flex flex-col gap-4 p-4 hover:bg-muted/30 sm:flex-row sm:items-center sm:p-5">
                {mode === 'teacher' && <Avatar name={b.studentName} />}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-foreground">{b.subject}</p>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {dateStr} · {b.durationMins} mins
                    {mode === 'teacher' && ` · ${b.studentName} (${b.studentForm})`}
                  </p>
                  {b.notes && <p className="mt-1 text-xs text-muted-foreground">Notes: {b.notes}</p>}
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="text-base font-semibold tabular-nums">{formatRM(b.price)}</span>
                  {mode === 'teacher' && b.status === 'Requested' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateBooking(b.id, 'Approved')}
                        className="inline-flex items-center gap-1 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20"
                      >
                        <Check className="size-3.5" aria-hidden="true" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBooking(b.id, 'Declined')}
                        className="inline-flex items-center gap-1 rounded-lg bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/20"
                      >
                        <X className="size-3.5" aria-hidden="true" /> Decline
                      </button>
                    </div>
                  )}
                  {mode === 'teacher' && b.status === 'Approved' && (
                    <SecondaryButton type="button" className="h-8 px-3 text-xs" onClick={() => updateBooking(b.id, 'Completed')}>
                      Mark completed
                    </SecondaryButton>
                  )}
                </div>
              </div>
            )
          })}
          {visible.length === 0 && (
            <p className="p-10 text-center text-sm text-muted-foreground">No personal tuition bookings yet.</p>
          )}
        </div>
      </Card>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 p-4 backdrop-blur-sm sm:items-center" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-slot-title"
            className="w-full max-w-lg rounded-2xl bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="book-slot-title" className="text-lg font-semibold">Request personal 1-to-1 slot</h2>
            <p className="text-sm text-muted-foreground">Pick your preferred date, time and topic. Cikgu Farah will confirm availability.</p>
            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <form onSubmit={handleRequest} className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Subject / Topic" id="bk-subject" className="sm:col-span-2">
                <SelectInput id="bk-subject" name="subject" defaultValue="Add Maths">
                  {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                </SelectInput>
              </Field>
              <Field label="Preferred date & time" id="bk-datetime">
                <TextInput id="bk-datetime" name="datetime" type="datetime-local" defaultValue="2026-12-12T10:00" required />
              </Field>
              <Field label="Duration & fee" id="bk-duration">
                <SelectInput id="bk-duration" name="durationMins" defaultValue="60">
                  <option value="60">60 mins (RM 60.00)</option>
                  <option value="90">90 mins (RM 90.00)</option>
                  <option value="120">120 mins (RM 115.00)</option>
                </SelectInput>
              </Field>
              <Field label="Topics or questions to cover" id="bk-notes" className="sm:col-span-2">
                <TextInput id="bk-notes" name="notes" placeholder="e.g. SPM trial Paper 2 vectors & differentiation" />
              </Field>
              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <SecondaryButton type="button" onClick={() => setOpen(false)}>Cancel</SecondaryButton>
                <PrimaryButton type="submit" disabled={submitting}>{submitting ? 'Sending...' : 'Send request'}</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

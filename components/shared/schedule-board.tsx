'use client'

import { useState } from 'react'
import { CalendarDays, Clock, MapPin, Megaphone, Pin, Plus, Trash2 } from 'lucide-react'
import { Card, CardHeader } from '@/components/shared/card'
import { Field, PrimaryButton, SecondaryButton, SelectInput, TextInput } from '@/components/shared/form-field'
import { formatDate, type AnnouncementRecord, type CalendarEventRecord } from '@/lib/data'
import { cn } from '@/lib/utils'

export function ScheduleBoard({
  mode,
  classroomId,
  initialAnnouncements,
  initialEvents,
}: {
  mode: 'teacher' | 'student'
  classroomId: number
  initialAnnouncements: AnnouncementRecord[]
  initialEvents: CalendarEventRecord[]
}) {
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>(initialAnnouncements)
  const [events, setEvents] = useState<CalendarEventRecord[]>(initialEvents)
  const [showAnnForm, setShowAnnForm] = useState(false)
  const [showEvtForm, setShowEvtForm] = useState(false)

  async function addAnnouncement(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const res = await fetch('/api/announcements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        classroomId,
        title: fd.get('title'),
        content: fd.get('content'),
        audience: fd.get('audience'),
        pinned: fd.get('pinned') === 'on',
      }),
    })
    if (res.ok) {
      const data = await res.json()
      setAnnouncements((prev) => [data.announcement, ...prev])
      setShowAnnForm(false)
    }
  }

  async function deleteAnnouncement(id: number) {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id))
    await fetch(`/api/announcements?id=${id}`, { method: 'DELETE' })
  }

  async function addEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const res = await fetch('/api/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        classroomId,
        title: fd.get('title'),
        date: fd.get('date'),
        time: fd.get('time'),
        eventType: fd.get('eventType'),
        venue: fd.get('venue'),
        notes: fd.get('notes'),
      }),
    })
    if (res.ok) {
      const data = await res.json()
      setEvents((prev) => [...prev, data.event].sort((a, b) => a.date.localeCompare(b.date)))
      setShowEvtForm(false)
    }
  }

  async function deleteEvent(id: number) {
    setEvents((prev) => prev.filter((ev) => ev.id !== id))
    await fetch(`/api/calendar?id=${id}`, { method: 'DELETE' })
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader
          title="Announcement board"
          description="Important notices, holiday reminders, and exam tips"
          action={
            mode === 'teacher' && (
              <PrimaryButton type="button" className="h-9 px-3 text-xs" onClick={() => setShowAnnForm((v) => !v)}>
                <Plus className="size-3.5" aria-hidden="true" /> New notice
              </PrimaryButton>
            )
          }
        />

        {showAnnForm && mode === 'teacher' && (
          <form onSubmit={addAnnouncement} className="m-5 flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
            <Field label="Title" id="ann-title">
              <TextInput id="ann-title" name="title" placeholder="e.g. Extra Add Maths Revision" required />
            </Field>
            <Field label="Message" id="ann-content">
              <TextInput id="ann-content" name="content" placeholder="Write announcement details..." required />
            </Field>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SelectInput aria-label="Audience" name="audience" defaultValue="All" className="w-40">
                <option value="All">All students</option>
                <option value="Form 1 – 3">Form 1 – 3</option>
                <option value="Form 4 & 5">Form 4 & 5</option>
              </SelectInput>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" name="pinned" className="size-4 rounded border-input accent-primary" /> Pin notice
              </label>
              <div className="flex gap-2">
                <SecondaryButton type="button" className="h-9 px-3 text-xs" onClick={() => setShowAnnForm(false)}>Cancel</SecondaryButton>
                <PrimaryButton type="submit" className="h-9 px-3 text-xs">Post</PrimaryButton>
              </div>
            </div>
          </form>
        )}

        <ul className="mt-4 divide-y divide-border border-t border-border">
          {announcements.map((a) => (
            <li key={a.id} className="p-5 sm:px-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  {a.pinned ? (
                    <Pin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  ) : (
                    <Megaphone className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  )}
                  <h3 className="font-semibold text-foreground">{a.title}</h3>
                </div>
                {mode === 'teacher' && (
                  <button
                    type="button"
                    onClick={() => deleteAnnouncement(a.id)}
                    aria-label={`Delete ${a.title}`}
                    className="rounded-lg p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{a.content}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Posted {formatDate(a.createdAt)} · Audience: {a.audience}
              </p>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <CardHeader
          title="Classes & holidays calendar"
          description="Upcoming group classes, personal slots, and public holidays"
          action={
            mode === 'teacher' && (
              <PrimaryButton type="button" className="h-9 px-3 text-xs" onClick={() => setShowEvtForm((v) => !v)}>
                <Plus className="size-3.5" aria-hidden="true" /> Add date
              </PrimaryButton>
            )
          }
        />

        {showEvtForm && mode === 'teacher' && (
          <form onSubmit={addEvent} className="m-5 grid gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:grid-cols-2">
            <Field label="Event title" id="evt-title" className="sm:col-span-2">
              <TextInput id="evt-title" name="title" placeholder="e.g. Thaipusam Holiday / Extra Class" required />
            </Field>
            <Field label="Date" id="evt-date">
              <TextInput id="evt-date" name="date" type="date" defaultValue="2026-12-15" required />
            </Field>
            <Field label="Type" id="evt-type">
              <SelectInput id="evt-type" name="eventType" defaultValue="Group Class">
                <option value="Group Class">Group Class</option>
                <option value="Personal Tuition">Personal Tuition</option>
                <option value="Holiday">Holiday</option>
              </SelectInput>
            </Field>
            <Field label="Time" id="evt-time">
              <TextInput id="evt-time" name="time" placeholder="4:00 PM – 6:00 PM" />
            </Field>
            <Field label="Venue" id="evt-venue">
              <TextInput id="evt-venue" name="venue" placeholder="Bilik Tuisyen A / Online" />
            </Field>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <SecondaryButton type="button" className="h-9 px-3 text-xs" onClick={() => setShowEvtForm(false)}>Cancel</SecondaryButton>
              <PrimaryButton type="submit" className="h-9 px-3 text-xs">Save event</PrimaryButton>
            </div>
          </form>
        )}

        <ul className="mt-4 divide-y divide-border border-t border-border">
          {events.map((ev) => {
            const dt = new Date(ev.date)
            const isHoliday = ev.eventType === 'Holiday'
            return (
              <li key={ev.id} className="flex items-start gap-3 p-5 sm:px-6">
                <div
                  className={cn(
                    'flex w-12 shrink-0 flex-col items-center justify-center rounded-xl py-1.5',
                    isHoliday ? 'bg-warning/10 text-warning' : 'bg-primary/10 text-primary',
                  )}
                >
                  <span className="text-[10px] font-medium uppercase">
                    {dt.toLocaleDateString('en-MY', { month: 'short' })}
                  </span>
                  <span className="text-sm font-semibold">{dt.getDate()}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-foreground">{ev.title}</p>
                    {mode === 'teacher' && (
                      <button
                        type="button"
                        onClick={() => deleteEvent(ev.id)}
                        aria-label={`Delete ${ev.title}`}
                        className="rounded-lg p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-3" aria-hidden="true" /> {ev.eventType}
                    </span>
                    {ev.time && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" aria-hidden="true" /> {ev.time}
                      </span>
                    )}
                    {ev.venue && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" aria-hidden="true" /> {ev.venue}
                      </span>
                    )}
                  </div>
                  {ev.notes && <p className="mt-1 text-xs text-muted-foreground">{ev.notes}</p>}
                </div>
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}

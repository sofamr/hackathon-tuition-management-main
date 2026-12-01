'use client'

import { useMemo, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { Avatar } from '@/components/shared/avatar'
import { SecondaryButton } from '@/components/shared/form-field'
import { CURRENT_YEAR, getClassDates, MONTHS, type AttendanceMark, type Student } from '@/lib/data'
import { cn } from '@/lib/utils'

type Sheet = Record<string, Record<string, AttendanceMark>>

const nextMark: Record<string, AttendanceMark> = { null: 'present', present: 'absent', absent: null }

export function AttendanceTable({
  classroomId,
  roster,
  initialSheets,
  initialMonth,
}: {
  classroomId: number
  roster: Student[]
  initialSheets: Record<number, Sheet>
  initialMonth: number
}) {
  const [month, setMonth] = useState(initialMonth)
  const [sheets, setSheets] = useState<Record<number, Sheet>>(initialSheets)
  const [saving, setSaving] = useState(false)
  const dates = useMemo(() => getClassDates(month), [month])
  const sheet = sheets[month] ?? {}

  function updateLocal(fn: (draft: Sheet) => void) {
    const draft: Sheet = Object.fromEntries(
      roster.map((s) => [s.id, { ...(sheet[s.id] ?? {}) }]),
    )
    fn(draft)
    setSheets((prev) => ({ ...prev, [month]: draft }))
  }

  async function persist(updates: { studentCode: string; date: string; mark: AttendanceMark }[]) {
    setSaving(true)
    try {
      await fetch('/api/attendance', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classroomId, updates }),
      })
    } finally {
      setSaving(false)
    }
  }

  const toggle = (sid: string, date: string) => {
    const current = sheet[sid]?.[date] ?? null
    const next = nextMark[String(current)]
    updateLocal((d) => {
      d[sid][date] = next
    })
    void persist([{ studentCode: sid, date, mark: next }])
  }

  const markColumn = (date: string, mark: AttendanceMark) => {
    updateLocal((d) => roster.forEach((s) => (d[s.id][date] = mark)))
    void persist(roster.map((s) => ({ studentCode: s.id, date, mark })))
  }

  const totals = roster.map((s) => {
    const marks = Object.values(sheet[s.id] ?? {}).filter((m) => m !== null)
    const present = marks.filter((m) => m === 'present').length
    return { id: s.id, present, total: marks.length }
  })
  const all = totals.reduce((a, t) => ({ p: a.p + t.present, t: a.t + t.total }), { p: 0, t: 0 })

  return (
    <Card>
      <div className="flex flex-col gap-4 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-2">
          <SecondaryButton
            aria-label="Previous month"
            className="size-9 px-0"
            disabled={month === 0}
            onClick={() => setMonth((m) => Math.max(0, m - 1))}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </SecondaryButton>
          <h2 className="min-w-32 text-center font-semibold" aria-live="polite">
            {MONTHS[month]} {CURRENT_YEAR}
          </h2>
          <SecondaryButton
            aria-label="Next month"
            className="size-9 px-0"
            disabled={month === 11}
            onClick={() => setMonth((m) => Math.min(11, m + 1))}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </SecondaryButton>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <Legend className="bg-success text-white" icon={<Check className="size-3" />} label="Present" />
          <Legend className="bg-destructive text-white" icon={<X className="size-3" />} label="Absent" />
          <Legend className="border border-dashed border-border bg-card" label="Not marked" />
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">
            Overall {all.t ? Math.round((all.p / all.t) * 100) : 0}%
          </span>
          {saving && <span className="text-xs text-muted-foreground">Saving...</span>}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 min-w-52 border-b border-border bg-muted/60 px-4 py-3 text-left text-xs font-medium text-muted-foreground backdrop-blur sm:px-5">
                Student
              </th>
              {dates.map((d) => {
                const dt = new Date(d)
                return (
                  <th key={d} scope="col" className="border-b border-border bg-muted/60 px-1 py-2 text-center font-medium">
                    <span className="block text-[10px] uppercase text-muted-foreground">
                      {dt.toLocaleDateString('en-MY', { weekday: 'short' })}
                    </span>
                    <span className="block text-sm text-foreground tabular-nums">{dt.getDate()}</span>
                    <span className="mt-1 flex justify-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => markColumn(d, 'present')}
                        aria-label={`Mark everyone present on ${d}`}
                        className="rounded p-0.5 text-muted-foreground hover:bg-success/10 hover:text-success"
                      >
                        <Check className="size-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => markColumn(d, 'absent')}
                        aria-label={`Mark everyone absent on ${d}`}
                        className="rounded p-0.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <X className="size-3" aria-hidden="true" />
                      </button>
                    </span>
                  </th>
                )
              })}
              <th scope="col" className="border-b border-border bg-muted/60 px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                Rate
              </th>
            </tr>
          </thead>
          <tbody>
            {roster.map((s, i) => {
              const t = totals[i]
              const rate = t.total ? Math.round((t.present / t.total) * 100) : null
              return (
                <tr key={s.id} className="group">
                  <th scope="row" className="sticky left-0 z-10 border-b border-border bg-card px-4 py-2.5 text-left font-normal group-hover:bg-muted/40 sm:px-5">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.name} className="size-8" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.form}</p>
                      </div>
                    </div>
                  </th>
                  {dates.map((d) => {
                    const mark = sheet[s.id]?.[d] ?? null
                    return (
                      <td key={d} className="border-b border-border px-1 py-2 text-center group-hover:bg-muted/40">
                        <button
                          type="button"
                          onClick={() => toggle(s.id, d)}
                          aria-label={`${s.name}, ${d}: ${mark ?? 'not marked'}. Click to change.`}
                          className={cn(
                            'mx-auto flex size-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                            mark === 'present' && 'bg-success text-white hover:bg-success/90',
                            mark === 'absent' && 'bg-destructive text-white hover:bg-destructive/90',
                            mark === null && 'border border-dashed border-border bg-card text-muted-foreground hover:border-primary hover:text-primary',
                          )}
                        >
                          {mark === 'present' && <Check className="size-4" aria-hidden="true" />}
                          {mark === 'absent' && <X className="size-4" aria-hidden="true" />}
                        </button>
                      </td>
                    )
                  })}
                  <td className="border-b border-border px-4 py-2 text-right group-hover:bg-muted/40">
                    <span className={cn('font-medium tabular-nums', rate !== null && rate < 80 ? 'text-destructive' : 'text-foreground')}>
                      {rate === null ? '—' : `${rate}%`}
                    </span>
                    <span className="block text-xs text-muted-foreground tabular-nums">
                      {t.present}/{t.total}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="p-4 text-xs text-muted-foreground sm:px-5">
        Tip: tap a cell to cycle between present, absent and not marked. Changes are saved automatically to the SQLite database.
      </p>
    </Card>
  )
}

function Legend({ className, icon, label }: { className: string; icon?: React.ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn('flex size-4 items-center justify-center rounded', className)} aria-hidden="true">
        {icon}
      </span>
      {label}
    </span>
  )
}

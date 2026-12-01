'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { CURRENT_YEAR, MONTHS, type AttendanceMark } from '@/lib/data'
import { cn } from '@/lib/utils'

export function MonthlyAttendance({
  sheets,
  initialMonth,
}: {
  sheets: Record<string, AttendanceMark>[]
  initialMonth: number
}) {
  const [month, setMonth] = useState(initialMonth)
  const entries = Object.entries(sheets[month])
  const marked = entries.filter(([, m]) => m !== null)
  const present = marked.filter(([, m]) => m === 'present').length

  return (
    <Card className="h-full">
      <div className="flex items-center justify-between p-5 pb-0 sm:p-6 sm:pb-0">
        <div>
          <h2 className="text-base font-semibold">Monthly attendance</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {present} present · {marked.length - present} absent
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            disabled={month === 0}
            onClick={() => setMonth((m) => m - 1)}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <span className="w-16 text-center text-sm font-medium" aria-live="polite">
            {MONTHS[month]} {String(CURRENT_YEAR).slice(2)}
          </span>
          <button
            type="button"
            aria-label="Next month"
            disabled={month === 11}
            onClick={() => setMonth((m) => m + 1)}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-40"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul className="grid grid-cols-4 gap-2 p-5 sm:grid-cols-5 sm:p-6">
        {entries.map(([date, mark]) => {
          const d = new Date(date)
          return (
            <li
              key={date}
              className={cn(
                'flex flex-col items-center rounded-xl border py-2',
                mark === 'present' && 'border-success/20 bg-success/10 text-success',
                mark === 'absent' && 'border-destructive/20 bg-destructive/10 text-destructive',
                mark === null && 'border-dashed border-border text-muted-foreground',
              )}
            >
              <span className="text-[10px] font-medium uppercase">{d.toLocaleDateString('en-MY', { weekday: 'short' })}</span>
              <span className="text-base font-semibold tabular-nums">{d.getDate()}</span>
              <span className="sr-only">{mark ?? 'upcoming'}</span>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

'use client'

import { useState } from 'react'
import { AlertCircle, CheckCircle2, Clock, Search, Wallet } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { StatCard } from '@/components/shared/stat-card'
import { Avatar } from '@/components/shared/avatar'
import { StatusBadge } from '@/components/shared/status-badge'
import { SelectInput, TextInput } from '@/components/shared/form-field'
import {
  CURRENT_MONTH_INDEX,
  CURRENT_YEAR,
  formatDate,
  formatRM,
  MONTHS,
  type FeeRecord,
  type FeeStatus,
  type Student,
} from '@/lib/data'

const TODAY = '2026-12-01'

export function FeeManager({
  initialRecords,
  students,
}: {
  initialRecords: FeeRecord[]
  students: Student[]
}) {
  const [records, setRecords] = useState<FeeRecord[]>(initialRecords)
  const [month, setMonth] = useState(`${MONTHS[CURRENT_MONTH_INDEX]} ${CURRENT_YEAR}`)
  const [status, setStatus] = useState<'All' | FeeStatus>('All')
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const studentById = new Map(students.map((s) => [s.id, s]))

  const inMonth = records.filter((r) => month === 'All' || r.month === month)
  const visible = inMonth
    .filter((r) => status === 'All' || r.status === status)
    .filter((r) => {
      const st = studentById.get(r.studentId)
      return st ? st.name.toLowerCase().includes(query.toLowerCase()) : false
    })
    .sort((a, b) => (a.month === b.month ? a.studentId.localeCompare(b.studentId) : 0))

  const sum = (s?: FeeStatus) => inMonth.filter((r) => !s || r.status === s).reduce((a, r) => a + r.amount, 0)

  async function markPaid(id: string) {
    setBusyId(id)
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Paid', paymentDate: TODAY } : r)))
    try {
      const res = await fetch('/api/fees', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'Paid', paymentDate: TODAY }),
      })
      if (res.ok) {
        const data = await res.json()
        setRecords((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: data.record.status, paymentDate: data.record.paymentDate } : r)),
        )
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total billed" value={formatRM(sum())} hint={`${inMonth.length} records`} icon={Wallet} />
        <StatCard label="Collected" value={formatRM(sum('Paid'))} icon={CheckCircle2} tone="success" />
        <StatCard label="Pending" value={formatRM(sum('Pending'))} icon={Clock} tone="warning" />
        <StatCard label="Overdue" value={formatRM(sum('Overdue'))} icon={AlertCircle} tone="destructive" />
      </div>

      <Card className="mt-4">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="fee-search" className="sr-only">Search student</label>
            <TextInput id="fee-search" placeholder="Search student name" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
          </div>
          <label htmlFor="fee-month" className="sr-only">Month</label>
          <SelectInput id="fee-month" value={month} onChange={(e) => setMonth(e.target.value)} className="sm:w-40">
            <option value="All">All months</option>
            {MONTHS.map((m) => (
              <option key={m} value={`${m} ${CURRENT_YEAR}`}>
                {m} {CURRENT_YEAR}
              </option>
            ))}
          </SelectInput>
          <label htmlFor="fee-status" className="sr-only">Status</label>
          <SelectInput id="fee-status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-36">
            {['All', 'Paid', 'Pending', 'Overdue'].map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All statuses' : s}</option>
            ))}
          </SelectInput>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Student</th>
                <th scope="col" className="px-4 py-3 font-medium">Month</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Amount</th>
                <th scope="col" className="px-4 py-3 font-medium">Payment date</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-5 py-3 text-right font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((r) => {
                const st = studentById.get(r.studentId)
                if (!st) return null
                return (
                  <tr key={r.id} className="hover:bg-muted/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={st.name} className="size-8" />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{st.name}</p>
                          <p className="text-xs text-muted-foreground">{st.form}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{r.month}</td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">{formatRM(r.amount)}</td>
                    <td className="px-4 py-3 text-muted-foreground tabular-nums">{formatDate(r.paymentDate)}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-5 py-3 text-right">
                      {r.status !== 'Paid' ? (
                        <button
                          type="button"
                          disabled={busyId === r.id}
                          onClick={() => markPaid(r.id)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 disabled:opacity-50"
                        >
                          {busyId === r.id ? 'Saving...' : 'Mark as paid'}
                        </button>
                      ) : (
                        <span className="px-2.5 text-xs text-muted-foreground">Receipt sent</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {visible.length === 0 && (
            <p className="p-10 text-center text-sm text-muted-foreground">No fee records match your filters.</p>
          )}
        </div>
      </Card>
    </>
  )
}

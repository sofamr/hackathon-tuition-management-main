'use client'

import { useState } from 'react'
import { CheckCircle2, ExternalLink, FileUp, Receipt, Search, XCircle } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { Avatar } from '@/components/shared/avatar'
import { StatusBadge } from '@/components/shared/status-badge'
import { Field, PrimaryButton, SecondaryButton, SelectInput, TextInput } from '@/components/shared/form-field'
import { CURRENT_YEAR, formatDate, formatRM, MONTHS, type ReceiptRecord, type ReceiptStatus } from '@/lib/data'

const BANKS = ['Maybank2u', 'CIMB Clicks', 'Public Bank', 'RHB Now', 'Bank Islam', 'Hong Leong', 'DuitNow QR']

export function ReceiptManager({
  mode,
  classroomId,
  initialReceipts,
  studentCode,
  defaultAmount = 180,
}: {
  mode: 'teacher' | 'student'
  classroomId: number
  initialReceipts: ReceiptRecord[]
  studentCode?: string
  defaultAmount?: number
}) {
  const [list, setList] = useState<ReceiptRecord[]>(initialReceipts)
  const [statusFilter, setStatusFilter] = useState<'All' | ReceiptStatus>('All')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const visible = list.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter
    const q = query.toLowerCase()
    const matchesQuery =
      !q ||
      r.studentName.toLowerCase().includes(q) ||
      r.refNo.toLowerCase().includes(q) ||
      r.senderBankName.toLowerCase().includes(q) ||
      r.feesMonthDate.toLowerCase().includes(q)
    return matchesStatus && matchesQuery
  })

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const fd = new FormData(e.currentTarget)
    fd.set('classroomId', String(classroomId))
    if (studentCode) fd.set('studentCode', studentCode)

    try {
      const res = await fetch('/api/receipts', {
        method: 'POST',
        body: fd,
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not submit receipt.')
        setSubmitting(false)
        return
      }
      setList((prev) => [data.receipt, ...prev])
      setOpen(false)
    } catch {
      setError('Network error while uploading receipt.')
    } finally {
      setSubmitting(false)
    }
  }

  async function updateStatus(id: number, status: ReceiptStatus) {
    setList((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
    await fetch('/api/receipts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
  }

  return (
    <>
      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <label htmlFor="receipt-search" className="sr-only">Search receipts</label>
            <TextInput
              id="receipt-search"
              placeholder="Search by ref no, bank, month, or student"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <SelectInput
            aria-label="Filter by receipt status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | ReceiptStatus)}
            className="sm:w-40"
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </SelectInput>
          {mode === 'student' && (
            <PrimaryButton type="button" onClick={() => { setError(null); setOpen(true) }}>
              <FileUp className="size-4" aria-hidden="true" /> Upload receipt
            </PrimaryButton>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
              <tr>
                {mode === 'teacher' && <th scope="col" className="px-5 py-3 font-medium">Student</th>}
                <th scope="col" className="px-5 py-3 font-medium">Fees month</th>
                <th scope="col" className="px-4 py-3 font-medium">Bank & Ref No</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Amount</th>
                <th scope="col" className="px-4 py-3 font-medium">Uploaded</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">Actions / File</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((r) => (
                <tr key={r.id} className="hover:bg-muted/40">
                  {mode === 'teacher' && (
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.studentName} className="size-8" />
                        <span className="font-medium">{r.studentName}</span>
                      </div>
                    </td>
                  )}
                  <td className="px-5 py-3 font-medium">{r.feesMonthDate}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.senderBankName}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">Ref #{r.refNo}</p>
                    {r.notes && <p className="mt-0.5 text-xs text-muted-foreground">{r.notes}</p>}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">{formatRM(r.amount)}</td>
                  <td className="px-4 py-3 text-muted-foreground tabular-nums">{formatDate(r.uploadDate)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {r.fileUrl && (
                        <a
                          href={r.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted"
                        >
                          View <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      )}
                      {mode === 'teacher' && r.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(r.id, 'Verified')}
                            className="inline-flex items-center gap-1 rounded-lg bg-success/10 px-2.5 py-1 text-xs font-medium text-success hover:bg-success/20"
                          >
                            <CheckCircle2 className="size-3.5" aria-hidden="true" /> Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(r.id, 'Rejected')}
                            className="inline-flex items-center gap-1 rounded-lg bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/20"
                          >
                            <XCircle className="size-3.5" aria-hidden="true" /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
              <Receipt className="size-8 text-muted-foreground/50" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">No payment receipts found.</p>
            </div>
          )}
        </div>
      </Card>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 p-4 backdrop-blur-sm sm:items-center" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-receipt-title"
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="upload-receipt-title" className="text-lg font-semibold">Upload payment receipt</h2>
            <p className="text-sm text-muted-foreground">Submit your bank transfer or DuitNow receipt for teacher verification.</p>
            {error && (
              <p role="alert" className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <form onSubmit={handleUpload} className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Fees month" id="rec-month">
                <SelectInput id="rec-month" name="feesMonthDate" defaultValue={`Dec ${CURRENT_YEAR}`}>
                  {MONTHS.map((m) => (
                    <option key={m} value={`${m} ${CURRENT_YEAR}`}>{m} {CURRENT_YEAR}</option>
                  ))}
                </SelectInput>
              </Field>
              <Field label="Amount (RM)" id="rec-amount">
                <TextInput id="rec-amount" name="amount" type="number" min={1} defaultValue={defaultAmount} required />
              </Field>
              <Field label="Sender bank name" id="rec-bank">
                <SelectInput id="rec-bank" name="senderBankName" defaultValue="Maybank2u">
                  {BANKS.map((b) => <option key={b}>{b}</option>)}
                </SelectInput>
              </Field>
              <Field label="Reference number" id="rec-ref">
                <TextInput id="rec-ref" name="refNo" placeholder="e.g. 91034572" required />
              </Field>
              <Field label="Receipt file (image/PDF, optional)" id="rec-file" className="sm:col-span-2">
                <input
                  id="rec-file"
                  name="file"
                  type="file"
                  accept="image/*,.pdf"
                  className="block w-full rounded-xl border border-input bg-card px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-primary"
                />
              </Field>
              <Field label="Notes (optional)" id="rec-notes" className="sm:col-span-2">
                <TextInput id="rec-notes" name="notes" placeholder="e.g. Transferred by father for December tuition" />
              </Field>
              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <SecondaryButton type="button" onClick={() => setOpen(false)}>Cancel</SecondaryButton>
                <PrimaryButton type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit receipt'}</PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

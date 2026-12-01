import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { AlertCircle, ArrowLeft, ArrowUpRight, CalendarCheck, CalendarDays, Megaphone, Receipt, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Card, CardHeader } from '@/components/shared/card'
import { BarChart } from '@/components/shared/bar-chart'
import { StatusBadge } from '@/components/shared/status-badge'
import { MonthlyAttendance } from '@/components/student/monthly-attendance'
import { CURRENT_MONTH_INDEX, CURRENT_YEAR, formatDate, formatRM, MONTHS } from '@/lib/data'
import { prisma } from '@/lib/prisma'
import {
  getActiveStudentProfile,
  getAnnouncements,
  getCalendarEvents,
  getClassFeeRecords,
  getClassroomById,
  getStudentYearlyAttendance,
} from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function StudentClassDashboard({ params }: { params: Promise<{ id: string }> }) {
  const student = await getActiveStudentProfile()
  if (!student || !student.dbId) redirect('/login?role=student')

  const { id } = await params
  const classroomId = Number(id)
  if (!classroomId) notFound()

  const [classroom, enrollment] = await Promise.all([
    getClassroomById(classroomId),
    prisma.enrollment.findUnique({
      where: { classroomId_studentId: { classroomId, studentId: student.dbId } },
    }),
  ])

  if (!classroom || !enrollment) {
    notFound()
  }

  const [{ sheets, yearly }, allFees, announcements, events] = await Promise.all([
    getStudentYearlyAttendance(student.dbId, classroomId),
    getClassFeeRecords(classroomId),
    getAnnouncements(classroomId),
    getCalendarEvents(classroomId),
  ])

  const totals = yearly.reduce((a, m) => ({ p: a.p + m.present, t: a.t + m.total }), { p: 0, t: 0 })
  const yearlyRate = totals.t ? Math.round((totals.p / totals.t) * 100) : 0
  const lastMonth = yearly[CURRENT_MONTH_INDEX - 1]

  const fees = MONTHS.map((m) => {
    const rec = allFees.find((f) => f.studentId === student.id && f.month === `${m} ${CURRENT_YEAR}`)
    return { month: `${m} ${CURRENT_YEAR}`, rec }
  })
  const paid = fees.reduce((a, f) => a + (f.rec?.status === 'Paid' ? f.rec.amount : 0), 0)
  const due = fees.reduce((a, f) => a + (f.rec && f.rec.status !== 'Paid' ? f.rec.amount : 0), 0)

  return (
    <>
      <div className="mb-4">
        <Link href="/student" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to my classes
        </Link>
      </div>

      <PageHeader
        title={classroom.name}
        description={`${classroom.subject} · ${classroom.formLevel} · Instructor: ${classroom.teacherName} · Code: ${classroom.code}`}
        actions={
          <Link
            href={`/student/receipts?classId=${classroom.id}`}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/25 hover:bg-primary/90"
          >
            <Receipt className="size-4" aria-hidden="true" />
            Upload receipt
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={`${lastMonth.month} attendance`}
          value={`${lastMonth.rate}%`}
          hint={`${lastMonth.present} of ${lastMonth.total} classes`}
          icon={CalendarCheck}
          tone="success"
        />
        <StatCard label="Yearly attendance" value={`${yearlyRate}%`} hint={`${totals.p} of ${totals.t} classes in ${CURRENT_YEAR}`} icon={CalendarDays} />
        <StatCard label="Total paid" value={formatRM(paid)} hint={`${formatRM(classroom.monthlyFee)} per month`} icon={Wallet} />
        <StatCard label="Amount due" value={formatRM(due)} hint={due ? 'Please pay & upload receipt' : 'All settled — terima kasih!'} icon={AlertCircle} tone={due ? 'warning' : 'success'} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title="Yearly attendance" description={`Monthly attendance rate across ${CURRENT_YEAR}`} />
          <div className="p-5 pt-10 sm:p-6 sm:pt-10">
            <BarChart
              ariaLabel="Monthly attendance rate"
              max={100}
              data={yearly.map((m) => ({ label: m.month, value: m.rate, display: m.total ? `${m.rate}%` : 'No classes yet', muted: m.total === 0 }))}
            />
          </div>
        </Card>
        <div className="lg:col-span-2">
          <MonthlyAttendance sheets={sheets} initialMonth={CURRENT_MONTH_INDEX - 1} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Announcement board"
            description={`Notices from ${classroom.teacherName}`}
            action={
              <Link href={`/student/schedule?classId=${classroom.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                View all <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <ul className="mt-4 divide-y divide-border border-t border-border">
            {announcements.slice(0, 3).map((a) => (
              <li key={a.id} className="px-5 py-3.5 sm:px-6">
                <div className="flex items-center gap-2">
                  <Megaphone className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  <p className="truncate text-sm font-medium">{a.title}</p>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{a.content}</p>
              </li>
            ))}
            {announcements.length === 0 && (
              <li className="px-5 py-8 text-center text-xs text-muted-foreground">No announcements posted yet.</li>
            )}
          </ul>
        </Card>

        <Card>
          <CardHeader
            title="Upcoming classes & holidays"
            description="Group schedule and public holidays"
            action={
              <Link href={`/student/bookings?classId=${classroom.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Book 1-to-1 <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <ul className="mt-4 divide-y divide-border border-t border-border">
            {events.slice(0, 3).map((ev) => (
              <li key={ev.id} className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{ev.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(ev.date)} {ev.time ? `· ${ev.time}` : ''} {ev.venue ? `· ${ev.venue}` : ''}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                  {ev.eventType}
                </span>
              </li>
            ))}
            {events.length === 0 && (
              <li className="px-5 py-8 text-center text-xs text-muted-foreground">No upcoming dates scheduled yet.</li>
            )}
          </ul>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Payment history" description={`12-month tuition fee record for ${CURRENT_YEAR}`} />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium sm:px-6">Month</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Amount</th>
                <th scope="col" className="px-4 py-3 font-medium">Payment date</th>
                <th scope="col" className="px-5 py-3 font-medium sm:px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {fees.map(({ month, rec }) => (
                <tr key={month} className="hover:bg-muted/40">
                  <td className="px-5 py-3 font-medium sm:px-6">{month}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{rec ? formatRM(rec.amount) : '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground tabular-nums">{formatDate(rec?.paymentDate ?? null)}</td>
                  <td className="px-5 py-3 sm:px-6">{rec ? <StatusBadge status={rec.status} /> : <span className="text-xs text-muted-foreground">Not billed</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}

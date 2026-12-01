import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  CalendarCheck,
  Clock,
  MapPin,
  Megaphone,
  Plus,
  Users,
  Wallet,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Card, CardHeader } from '@/components/shared/card'
import { BarChart, ProgressBar } from '@/components/shared/bar-chart'
import { Avatar } from '@/components/shared/avatar'
import { StatusBadge } from '@/components/shared/status-badge'
import { CopyCodeBadge } from '@/components/shared/copy-code-badge'
import { CURRENT_MONTH_INDEX, formatDate, formatRM, MONTHS } from '@/lib/data'
import { getActiveTeacherUser, getAnnouncements, getCalendarEvents, getClassroomById } from '@/lib/queries'
import { getClassSummary } from '@/lib/stats'

export const dynamic = 'force-dynamic'

export default async function TeacherClassDashboard({ params }: { params: Promise<{ id: string }> }) {
  const teacher = await getActiveTeacherUser()
  if (!teacher) redirect('/login?role=teacher')

  const { id } = await params
  const classroomId = Number(id)
  if (!classroomId) notFound()

  const classroom = await getClassroomById(classroomId)
  if (!classroom || classroom.teacherId !== teacher.id) {
    notFound()
  }

  const [s, events, announcements] = await Promise.all([
    getClassSummary(classroomId),
    getCalendarEvents(classroomId),
    getAnnouncements(classroomId),
  ])

  const collectionPct = s.expected ? Math.round((s.collected / s.expected) * 100) : 0
  const diff = s.attendanceRate - s.prevAttendanceRate
  const upcomingEvents = events.slice(0, 3)

  return (
    <>
      <div className="mb-4">
        <Link href="/teacher" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to my classes
        </Link>
      </div>

      <PageHeader
        title={classroom.name}
        description={`${classroom.subject} · ${classroom.formLevel} · ${classroom.classType} · ${formatRM(classroom.monthlyFee)}/mo`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <CopyCodeBadge code={classroom.code} />
            <Link
              href={`/teacher/attendance?classId=${classroom.id}`}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/25 hover:bg-primary/90"
            >
              <Plus className="size-4" aria-hidden="true" />
              Take attendance
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total students" value={String(s.totalStudents)} hint={`${s.newThisYear} enrolled`} icon={Users} />
        <StatCard
          label="Attendance rate"
          value={`${s.attendanceRate}%`}
          hint={`${s.attendanceMonth} · ${diff >= 0 ? '+' : ''}${diff}% vs previous month`}
          icon={CalendarCheck}
          tone="success"
        />
        <StatCard label="Collected fees" value={formatRM(s.collected)} hint={`${collectionPct}% of ${formatRM(s.expected)} this month`} icon={Wallet} />
        <StatCard
          label="Outstanding fees"
          value={formatRM(s.outstanding)}
          hint={`${s.outstandingCount} unpaid records`}
          icon={AlertCircle}
          tone="destructive"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Fee collection"
            description="Fees collected each month in 2026"
            action={
              <Link href={`/teacher/fees?classId=${classroom.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                View all <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <div className="p-5 pt-10 sm:p-6 sm:pt-10">
            <BarChart
              ariaLabel="Monthly fee collection in Ringgit"
              data={s.monthlyCollections.map((d, i) => ({
                ...d,
                display: formatRM(d.value),
                muted: i === CURRENT_MONTH_INDEX,
              }))}
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="This month" description={`${MONTHS[CURRENT_MONTH_INDEX]} 2026 collection progress`} />
          <div className="flex flex-col gap-5 p-5 sm:p-6">
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-semibold tabular-nums">{collectionPct}%</span>
                <span className="text-xs text-muted-foreground">
                  {formatRM(s.collected)} / {formatRM(s.expected)}
                </span>
              </div>
              <ProgressBar value={collectionPct} className="mt-3" />
            </div>
            <div className="border-t border-border pt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Upcoming schedule</h3>
                <Link href={`/teacher/schedule?classId=${classroom.id}`} className="text-xs font-medium text-primary hover:underline">
                  Calendar
                </Link>
              </div>
              <ul className="mt-3 flex flex-col gap-3">
                {upcomingEvents.map((c) => {
                  const dt = new Date(c.date)
                  const dayLabel = dt.toLocaleDateString('en-MY', { weekday: 'short' })
                  const dayNum = dt.getDate()
                  return (
                    <li key={c.id} className="flex gap-3">
                      <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 py-1.5 text-primary">
                        <span className="text-[10px] font-medium uppercase">{dayLabel}</span>
                        <span className="text-sm font-semibold">{dayNum}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{c.title}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3" aria-hidden="true" /> {c.time || c.eventType}
                        </p>
                        {c.venue && (
                          <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                            <MapPin className="size-3" aria-hidden="true" /> {c.venue}
                          </p>
                        )}
                      </div>
                    </li>
                  )
                })}
                {upcomingEvents.length === 0 && (
                  <li className="text-xs text-muted-foreground">
                    No events scheduled yet.{' '}
                    <Link href={`/teacher/schedule?classId=${classroom.id}`} className="text-primary hover:underline">
                      Add class dates
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Outstanding payments"
            description="Students with pending or overdue fees"
            action={
              <Link href={`/teacher/receipts?classId=${classroom.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Review receipts <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <ul className="mt-4 divide-y divide-border border-t border-border">
            {s.outstandingRecords.slice(0, 6).map((f) => (
              <li key={f.id} className="flex items-center gap-3 px-5 py-3 sm:px-6">
                <Avatar name={f.studentName} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{f.studentName}</p>
                  <p className="text-xs text-muted-foreground">
                    {f.studentForm} · {f.month}
                  </p>
                </div>
                <span className="text-sm font-medium tabular-nums">{formatRM(f.amount)}</span>
                <StatusBadge status={f.status} />
              </li>
            ))}
            {s.outstandingRecords.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-muted-foreground">No outstanding payments for this class.</li>
            )}
          </ul>
        </Card>

        <Card>
          <CardHeader
            title="Announcement board"
            description="Class notices for enrolled students"
            action={
              <Link href={`/teacher/schedule?classId=${classroom.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Manage <ArrowUpRight className="size-3.5" aria-hidden="true" />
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
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {formatDate(a.createdAt)} · {a.audience}
                </p>
              </li>
            ))}
            {announcements.length === 0 && (
              <li className="px-5 py-8 text-center text-xs text-muted-foreground">
                No announcements yet.
              </li>
            )}
          </ul>
        </Card>
      </div>
    </>
  )
}

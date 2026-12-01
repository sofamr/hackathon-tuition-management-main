import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { AttendanceTable } from '@/components/teacher/attendance-table'
import { CURRENT_MONTH_INDEX, MONTHS } from '@/lib/data'
import { resolveTeacherClassContext } from '@/lib/class-context'
import { getAttendanceSheetForMonth, getClassStudents } from '@/lib/queries'

export const metadata: Metadata = { title: 'Attendance · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function AttendancePage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { teacher, classes, activeClass } = await resolveTeacherClassContext(classId)
  if (!teacher) redirect('/login?role=teacher')
  if (!activeClass) return <NoClassEmptyState role="teacher" />

  const [students, allSheets] = await Promise.all([
    getClassStudents(activeClass.id, true),
    Promise.all(MONTHS.map((_, mi) => getAttendanceSheetForMonth(activeClass.id, mi))),
  ])
  const roster = students.filter((s) => s.active)
  const initialSheets = Object.fromEntries(allSheets.map((sheet, mi) => [mi, sheet]))

  return (
    <>
      <ClassContextBar role="teacher" activeClass={activeClass} classes={classes} basePath="/teacher/attendance" />
      <PageHeader
        title="Monthly attendance"
        description={`Mark attendance by date for ${activeClass.name}.`}
      />
      <AttendanceTable
        classroomId={activeClass.id}
        roster={roster}
        initialSheets={initialSheets}
        initialMonth={CURRENT_MONTH_INDEX}
      />
    </>
  )
}

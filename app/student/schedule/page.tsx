import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { ScheduleBoard } from '@/components/shared/schedule-board'
import { resolveStudentClassContext } from '@/lib/class-context'
import { getAnnouncements, getCalendarEvents } from '@/lib/queries'

export const metadata: Metadata = { title: 'Calendar & Board · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function StudentSchedulePage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { student, classes, activeClass } = await resolveStudentClassContext(classId)
  if (!student || !student.dbId) redirect('/login?role=student')
  if (!activeClass) return <NoClassEmptyState role="student" />

  const [announcements, events] = await Promise.all([
    getAnnouncements(activeClass.id),
    getCalendarEvents(activeClass.id),
  ])
  return (
    <>
      <ClassContextBar role="student" activeClass={activeClass} classes={classes} basePath="/student/schedule" />
      <PageHeader
        title="Calendar & announcement board"
        description={`Check upcoming group tuition classes, public holidays, and notices for ${activeClass.name}.`}
      />
      <ScheduleBoard
        mode="student"
        classroomId={activeClass.id}
        initialAnnouncements={announcements}
        initialEvents={events}
      />
    </>
  )
}

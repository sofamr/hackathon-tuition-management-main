import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { ScheduleBoard } from '@/components/shared/schedule-board'
import { resolveTeacherClassContext } from '@/lib/class-context'
import { getAnnouncements, getCalendarEvents } from '@/lib/queries'

export const metadata: Metadata = { title: 'Calendar & Board · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function TeacherSchedulePage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { teacher, classes, activeClass } = await resolveTeacherClassContext(classId)
  if (!teacher) redirect('/login?role=teacher')
  if (!activeClass) return <NoClassEmptyState role="teacher" />

  const [announcements, events] = await Promise.all([
    getAnnouncements(activeClass.id),
    getCalendarEvents(activeClass.id),
  ])
  return (
    <>
      <ClassContextBar role="teacher" activeClass={activeClass} classes={classes} basePath="/teacher/schedule" />
      <PageHeader
        title="Calendar & announcement board"
        description={`Post notices and schedule dates or holidays for ${activeClass.name}.`}
      />
      <ScheduleBoard
        mode="teacher"
        classroomId={activeClass.id}
        initialAnnouncements={announcements}
        initialEvents={events}
      />
    </>
  )
}

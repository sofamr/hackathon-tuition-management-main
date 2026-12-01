import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { BookingManager } from '@/components/shared/booking-manager'
import { resolveStudentClassContext } from '@/lib/class-context'
import { getBookings } from '@/lib/queries'

export const metadata: Metadata = { title: 'Personal Slots · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function StudentBookingsPage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { student, classes, activeClass } = await resolveStudentClassContext(classId)
  if (!student || !student.dbId) redirect('/login?role=student')
  if (!activeClass) return <NoClassEmptyState role="student" />

  const bookings = await getBookings({ classroomId: activeClass.id, studentDbId: student.dbId })

  return (
    <>
      <ClassContextBar role="student" activeClass={activeClass} classes={classes} basePath="/student/bookings" />
      <PageHeader
        title="Personal tuition slots"
        description={`Request 1-to-1 personal tuition sessions for ${activeClass.name}.`}
      />
      <BookingManager
        mode="student"
        classroomId={activeClass.id}
        initialBookings={bookings}
        studentCode={student.id}
      />
    </>
  )
}

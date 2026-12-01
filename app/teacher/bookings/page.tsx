import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { BookingManager } from '@/components/shared/booking-manager'
import { resolveTeacherClassContext } from '@/lib/class-context'
import { getBookings } from '@/lib/queries'

export const metadata: Metadata = { title: 'Personal Slots · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function TeacherBookingsPage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { teacher, classes, activeClass } = await resolveTeacherClassContext(classId)
  if (!teacher) redirect('/login?role=teacher')
  if (!activeClass) return <NoClassEmptyState role="teacher" />

  const bookings = await getBookings({ classroomId: activeClass.id })
  return (
    <>
      <ClassContextBar role="teacher" activeClass={activeClass} classes={classes} basePath="/teacher/bookings" />
      <PageHeader
        title="Personal tuition slots"
        description={`Review, approve, or decline 1-to-1 personal tuition requests for ${activeClass.name}.`}
      />
      <BookingManager mode="teacher" classroomId={activeClass.id} initialBookings={bookings} />
    </>
  )
}

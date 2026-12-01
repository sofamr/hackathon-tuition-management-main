import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { TeacherClassesHub } from '@/components/teacher/teacher-classes-hub'
import { getActiveTeacherUser, getTeacherClasses } from '@/lib/queries'

export const metadata: Metadata = { title: 'My Classes · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function TeacherClassesPage() {
  const teacher = await getActiveTeacherUser()
  if (!teacher) {
    redirect('/login?role=teacher')
  }

  const classes = await getTeacherClasses(teacher.id)

  return (
    <>
      <PageHeader
        title={`Welcome, ${teacher.name}`}
        description="Manage your tuition classes, share class codes with students, or open a class dashboard."
      />
      <TeacherClassesHub initialClasses={classes} />
    </>
  )
}

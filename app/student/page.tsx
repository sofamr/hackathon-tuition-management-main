import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { StudentClassesHub } from '@/components/student/student-classes-hub'
import { getActiveStudentProfile, getStudentEnrolledClasses } from '@/lib/queries'

export const metadata: Metadata = { title: 'My Classes · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function StudentClassesPage() {
  const student = await getActiveStudentProfile()
  if (!student || !student.dbId) {
    redirect('/login?role=student')
  }

  const classes = await getStudentEnrolledClasses(student.dbId)

  return (
    <>
      <PageHeader
        title={`Hi, ${student.name.split(' ')[0]}`}
        description="Select an enrolled class to open its dashboard, or join a new class using your teacher's class code."
      />
      <StudentClassesHub initialClasses={classes} />
    </>
  )
}

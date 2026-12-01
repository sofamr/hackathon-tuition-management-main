import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { StudentManager } from '@/components/teacher/student-manager'
import { resolveTeacherClassContext } from '@/lib/class-context'
import { getClassStudents } from '@/lib/queries'

export const metadata: Metadata = { title: 'Students · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { teacher, classes, activeClass } = await resolveTeacherClassContext(classId)
  if (!teacher) redirect('/login?role=teacher')
  if (!activeClass) return <NoClassEmptyState role="teacher" />

  const students = await getClassStudents(activeClass.id)
  return (
    <>
      <ClassContextBar role="teacher" activeClass={activeClass} classes={classes} basePath="/teacher/students" />
      <PageHeader title="Students" description={`Enrolled students for ${activeClass.name} (Code: ${activeClass.code}).`} />
      <StudentManager classroomId={activeClass.id} initialStudents={students} />
    </>
  )
}

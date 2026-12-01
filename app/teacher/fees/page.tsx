import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { FeeManager } from '@/components/teacher/fee-manager'
import { resolveTeacherClassContext } from '@/lib/class-context'
import { getClassFeeRecords, getClassStudents } from '@/lib/queries'

export const metadata: Metadata = { title: 'Tuition Fees · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function FeesPage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { teacher, classes, activeClass } = await resolveTeacherClassContext(classId)
  if (!teacher) redirect('/login?role=teacher')
  if (!activeClass) return <NoClassEmptyState role="teacher" />

  const [records, students] = await Promise.all([
    getClassFeeRecords(activeClass.id),
    getClassStudents(activeClass.id, true),
  ])

  return (
    <>
      <ClassContextBar role="teacher" activeClass={activeClass} classes={classes} basePath="/teacher/fees" />
      <PageHeader title="Tuition fees" description={`Track monthly payments in Ringgit Malaysia for ${activeClass.name}.`} />
      <FeeManager initialRecords={records} students={students} />
    </>
  )
}

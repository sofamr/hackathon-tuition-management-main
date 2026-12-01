import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { MaterialManager } from '@/components/shared/material-manager'
import { resolveStudentClassContext } from '@/lib/class-context'
import { getMaterials } from '@/lib/queries'

export const metadata: Metadata = { title: 'Materials · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function StudentMaterialsPage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { student, classes, activeClass } = await resolveStudentClassContext(classId)
  if (!student || !student.dbId) redirect('/login?role=student')
  if (!activeClass) return <NoClassEmptyState role="student" />

  const materials = await getMaterials(activeClass.id)
  return (
    <>
      <ClassContextBar role="student" activeClass={activeClass} classes={classes} basePath="/student/materials" />
      <PageHeader
        title="Study materials"
        description={`Download notes, formula sheets, and worksheets for ${activeClass.name}.`}
      />
      <MaterialManager mode="student" classroomId={activeClass.id} initialMaterials={materials} />
    </>
  )
}

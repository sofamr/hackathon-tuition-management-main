import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { MaterialManager } from '@/components/shared/material-manager'
import { resolveTeacherClassContext } from '@/lib/class-context'
import { getMaterials } from '@/lib/queries'

export const metadata: Metadata = { title: 'Materials · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function TeacherMaterialsPage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { teacher, classes, activeClass } = await resolveTeacherClassContext(classId)
  if (!teacher) redirect('/login?role=teacher')
  if (!activeClass) return <NoClassEmptyState role="teacher" />

  const materials = await getMaterials(activeClass.id)
  return (
    <>
      <ClassContextBar role="teacher" activeClass={activeClass} classes={classes} basePath="/teacher/materials" />
      <PageHeader
        title="Study materials"
        description={`Upload notes, formula sheets, and past-year drills for ${activeClass.name}.`}
      />
      <MaterialManager mode="teacher" classroomId={activeClass.id} initialMaterials={materials} />
    </>
  )
}

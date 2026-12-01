import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { ReceiptManager } from '@/components/shared/receipt-manager'
import { resolveTeacherClassContext } from '@/lib/class-context'
import { getReceipts } from '@/lib/queries'

export const metadata: Metadata = { title: 'Receipts · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function TeacherReceiptsPage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { teacher, classes, activeClass } = await resolveTeacherClassContext(classId)
  if (!teacher) redirect('/login?role=teacher')
  if (!activeClass) return <NoClassEmptyState role="teacher" />

  const receipts = await getReceipts({ classroomId: activeClass.id })
  return (
    <>
      <ClassContextBar role="teacher" activeClass={activeClass} classes={classes} basePath="/teacher/receipts" />
      <PageHeader
        title="Payment receipts"
        description={`Verify student bank transfers and DuitNow receipts for ${activeClass.name}.`}
      />
      <ReceiptManager mode="teacher" classroomId={activeClass.id} initialReceipts={receipts} />
    </>
  )
}

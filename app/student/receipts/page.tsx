import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ClassContextBar, NoClassEmptyState } from '@/components/shared/class-context-bar'
import { ReceiptManager } from '@/components/shared/receipt-manager'
import { resolveStudentClassContext } from '@/lib/class-context'
import { getReceipts } from '@/lib/queries'

export const metadata: Metadata = { title: 'My Receipts · TutorTrack' }
export const dynamic = 'force-dynamic'

export default async function StudentReceiptsPage({ searchParams }: { searchParams: Promise<{ classId?: string }> }) {
  const { classId } = await searchParams
  const { student, classes, activeClass } = await resolveStudentClassContext(classId)
  if (!student || !student.dbId) redirect('/login?role=student')
  if (!activeClass) return <NoClassEmptyState role="student" />

  const receipts = await getReceipts({ classroomId: activeClass.id, studentDbId: student.dbId })

  return (
    <>
      <ClassContextBar role="student" activeClass={activeClass} classes={classes} basePath="/student/receipts" />
      <PageHeader
        title="My payment receipts"
        description={`Upload bank transfer or DuitNow receipts for ${activeClass.name}.`}
      />
      <ReceiptManager
        mode="student"
        classroomId={activeClass.id}
        initialReceipts={receipts}
        studentCode={student.id}
        defaultAmount={activeClass.monthlyFee}
      />
    </>
  )
}

import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/app-shell'
import { getActiveStudentProfile } from '@/lib/queries'

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const student = await getActiveStudentProfile()
  if (!student) {
    redirect('/login?role=student')
  }

  return (
    <AppShell role="student" userName={student.name} userSubtitle={`${student.form} · ${student.school}`}>
      {children}
    </AppShell>
  )
}

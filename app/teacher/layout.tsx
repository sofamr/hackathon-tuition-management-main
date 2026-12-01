import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/app-shell'
import { getActiveTeacherUser } from '@/lib/queries'

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const teacher = await getActiveTeacherUser()
  if (!teacher) {
    redirect('/login?role=teacher')
  }

  return (
    <AppShell role="teacher" userName={teacher.name} userSubtitle={teacher.state ? `${teacher.state} · Instructor` : 'Instructor'}>
      {children}
    </AppShell>
  )
}

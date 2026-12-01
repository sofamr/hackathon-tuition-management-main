import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, CheckCircle2, KeyRound, LayoutDashboard, Presentation, Users } from 'lucide-react'
import { SiteHeader } from '@/components/landing/site-header'
import { SiteFooter } from '@/components/landing/cta-footer'
import { Card } from '@/components/shared/card'
import { getActiveTeacherUser } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export default async function InstructorLandingPage() {
  const teacher = await getActiveTeacherUser()
  if (teacher) {
    redirect('/teacher')
  }

  return (
    <>
      <SiteHeader />
      <main className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
              <Presentation className="size-3.5" aria-hidden="true" />
              Instructor Portal
            </span>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground text-balance sm:text-5xl">
              Create your tuition class and share one code with students
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
              Set up group or 1-to-1 personal tuition classes in seconds. TutorTrack generates a unique class code you can send to students so they join directly into your roster, attendance sheet, and fee tracker.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register?role=teacher"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/25 hover:bg-primary/90"
              >
                Create instructor account & class <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login?role=teacher"
                className="inline-flex h-12 items-center rounded-xl border border-border bg-card px-6 text-sm font-medium text-foreground hover:bg-muted"
              >
                Log in as instructor
              </Link>
            </div>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-3">
            <Card className="p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Presentation className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold">1. Create a class</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Add the class name, subject, form level, schedule, and monthly fee in Ringgit Malaysia.
              </p>
            </Card>
            <Card className="p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <KeyRound className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold">2. Get your class code</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Receive an instant 6-character code (like <span className="font-mono font-semibold text-foreground">K7M3P9</span>) ready to copy and share on WhatsApp.
              </p>
            </Card>
            <Card className="p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <LayoutDashboard className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold">3. Open your class dashboard</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Track attendance by date, verify bank transfer receipts, upload notes, and approve 1-to-1 slots.
              </p>
            </Card>
          </div>

          <Card className="mt-12 flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
                <Users className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-foreground">Zero pre-loaded demo clutter</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Only your real classes and students who join with your code appear in your workspace.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-success">
              <CheckCircle2 className="size-4" aria-hidden="true" /> SQLite-backed persistence
            </div>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}

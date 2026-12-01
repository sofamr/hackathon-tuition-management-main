import Link from 'next/link'
import { ArrowRight, CheckCircle2, GraduationCap, Presentation } from 'lucide-react'
import { Card } from '@/components/shared/card'

const accounts = [
  {
    role: 'teacher',
    icon: Presentation,
    title: 'Teacher account',
    description: 'For part-time tutors running their own classes.',
    points: ['Create classes with shareable class codes', 'Mark attendance by date', 'Track fees in RM'],
  },
  {
    role: 'student',
    icon: GraduationCap,
    title: 'Student account',
    description: 'For students and parents following their progress.',
    points: ['Join classes using a class code', 'Monthly and yearly attendance', 'Upload receipts & view schedule'],
  },
] as const

export function AccountOptions() {
  return (
    <section id="accounts" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-primary">Accounts</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            One workspace for teachers and students
          </h2>
          <p className="mt-4 text-muted-foreground text-pretty">
            Choose the account that fits you. Teachers manage the classes, students see their own records.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {accounts.map((a) => (
            <Card key={a.role} className="flex flex-col p-6 sm:p-8">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <a.icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-semibold">{a.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>
              <ul className="mt-6 flex flex-col gap-3">
                {a.points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-foreground">
                    <CheckCircle2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-2 pt-8 sm:flex-row md:flex-col lg:flex-row [&>a]:whitespace-nowrap">
                <Link
                  href={`/register?role=${a.role}`}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Get Started
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href={`/login?role=${a.role}`}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-border bg-card px-5 text-sm font-medium text-foreground hover:bg-muted"
                >
                  Log in as {a.role}
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

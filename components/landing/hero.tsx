import Link from 'next/link'
import { ArrowRight, CalendarCheck, CheckCircle2, Users, Wallet } from 'lucide-react'
import { Card } from '@/components/shared/card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Avatar } from '@/components/shared/avatar'

const previewRows = [
  { name: 'Aisyah binti Rahman', form: 'Form 5', amount: 'RM 180.00', status: 'Paid' as const },
  { name: 'Tan Wei Ming', form: 'Form 4', amount: 'RM 200.00', status: 'Pending' as const },
  { name: 'Priya a/p Subramaniam', form: 'Form 5', amount: 'RM 200.00', status: 'Paid' as const },
]

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(79,70,229,0.12),transparent)]"
      />
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:pb-24 lg:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            Built for SPM & PT3 tuition teachers in Malaysia
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground text-balance sm:text-5xl lg:text-6xl">
            Run your tuition classes without the spreadsheet chaos
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
            TutorTrack keeps your students, attendance and monthly fees organised in one calm workspace — so you can
            spend your evenings teaching, not chasing payments.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground shadow-md shadow-primary/25 hover:bg-primary/90"
            >
              Get Started
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-xl border border-border bg-card px-5 text-sm font-medium text-foreground shadow-sm hover:bg-muted"
            >
              Log in
            </Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Or explore the{' '}
            <Link href="/teacher" className="font-medium text-primary hover:underline">
              teacher dashboard
            </Link>{' '}
            and{' '}
            <Link href="/student" className="font-medium text-primary hover:underline">
              student portal
            </Link>{' '}
            with sample data.
          </p>
        </div>

        <div className="relative mx-auto mt-14 max-w-5xl">
          <Card className="overflow-hidden p-3 shadow-xl shadow-primary/5 sm:p-4">
            <div className="rounded-xl border border-border bg-background p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { icon: Users, label: 'Active students', value: '42' },
                  { icon: CalendarCheck, label: 'Attendance rate', value: '94%' },
                  { icon: Wallet, label: 'Collected this month', value: 'RM 6,840' },
                ].map((s) => (
                  <div key={s.label} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <s.icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                      <p className="text-lg font-semibold tabular-nums">{s.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-xl border border-border bg-card">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <p className="text-sm font-semibold">December fees</p>
                  <span className="text-xs text-muted-foreground">3 of 42</span>
                </div>
                <ul>
                  {previewRows.map((r) => (
                    <li key={r.name} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-0">
                      <Avatar name={r.name} className="size-8" />
                      <div className="min-w-0 flex-1 text-left">
                        <p className="truncate text-sm font-medium">{r.name}</p>
                        <p className="text-xs text-muted-foreground">{r.form}</p>
                      </div>
                      <span className="hidden text-sm font-medium tabular-nums sm:block">{r.amount}</span>
                      <StatusBadge status={r.status} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}

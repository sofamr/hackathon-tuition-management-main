import { BarChart3, CalendarCheck, Smartphone, UserRoundCheck, Users, Wallet } from 'lucide-react'

const features = [
  {
    icon: Users,
    title: 'Student records',
    body: 'Keep every student’s form, school, subjects and parent contact in one tidy profile.',
  },
  {
    icon: CalendarCheck,
    title: 'One-tap attendance',
    body: 'Mark present or absent for each class date in a clean monthly grid.',
  },
  {
    icon: Wallet,
    title: 'Fee tracking in RM',
    body: 'See who has paid, who is pending and which fees are overdue at a glance.',
  },
  {
    icon: BarChart3,
    title: 'Clear insights',
    body: 'Monthly attendance rates and collection totals without building formulas.',
  },
  {
    icon: UserRoundCheck,
    title: 'Student portal',
    body: 'Students and parents can check attendance and 12-month payment history.',
  },
  {
    icon: Smartphone,
    title: 'Works on your phone',
    body: 'Fully responsive, so you can mark attendance right from the tuition room.',
  },
]

export function Features() {
  return (
    <section id="features" className="border-t border-border bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">Features</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Everything a part-time tutor needs. Nothing you don’t.
          </h2>
          <p className="mt-4 text-muted-foreground text-pretty">
            Designed with Malaysian secondary school tutors who teach Form 1 to Form 5 after school and on weekends.
          </p>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="bg-card p-6 sm:p-8">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

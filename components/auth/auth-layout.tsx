import { CalendarCheck, Users, Wallet } from 'lucide-react'
import { Logo } from '@/components/brand/logo'

const highlights = [
  { icon: Users, text: 'Manage every student profile in one place' },
  { icon: CalendarCheck, text: 'Mark attendance by date in seconds' },
  { icon: Wallet, text: 'Track monthly fees in Ringgit Malaysia' },
]

export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-4 py-8 sm:px-8">
        <Logo />
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">{description}</p>
          <div className="mt-8">{children}</div>
        </main>
      </div>
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl"
        />
        <p className="relative text-sm font-medium text-primary-foreground/80">Trusted by 1,200+ tutors across Malaysia</p>
        <div className="relative">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-balance">
            Less admin. More teaching. Happier students.
          </h2>
          <ul className="mt-8 flex flex-col gap-4">
            {highlights.map((h) => (
              <li key={h.text} className="flex items-center gap-3 text-sm">
                <span className="flex size-9 items-center justify-center rounded-xl bg-white/15">
                  <h.icon className="size-4.5" aria-hidden="true" />
                </span>
                {h.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-primary-foreground/70">© 2026 TutorTrack</p>
      </aside>
    </div>
  )
}

import Link from 'next/link'
import { Logo } from '@/components/brand/logo'

export function CallToAction() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center shadow-xl shadow-primary/20 sm:px-12">
          <figure className="mx-auto max-w-2xl">
            <blockquote className="text-xl font-medium leading-relaxed text-primary-foreground text-balance sm:text-2xl">
              “I used to track 30 students in WhatsApp and Excel. Now I know who has paid before I even start class.”
            </blockquote>
            <figcaption className="mt-4 text-sm text-primary-foreground/75">
              Cikgu Farah Nadia · Maths tutor, Petaling Jaya
            </figcaption>
          </figure>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-medium text-primary hover:bg-white/90"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-xl border border-white/30 px-5 text-sm font-medium text-primary-foreground hover:bg-white/10"
            >
              Log in
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <Logo />
        <p className="text-sm text-muted-foreground">© 2026 TutorTrack. Made for tutors across Malaysia.</p>
      </div>
    </footer>
  )
}

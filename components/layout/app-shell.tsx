'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import {
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Clock,
  GraduationCap,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Search,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { Avatar } from '@/components/shared/avatar'
import { translations, type Lang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type NavItem = { href: string; matchPath: string; labelKey: keyof typeof translations.en; icon: LucideIcon }

function SidebarNav({
  role,
  lang,
  onNavigate,
}: {
  role: 'teacher' | 'student'
  lang: Lang
  onNavigate: () => void
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const t = translations[lang]

  const classMatch = pathname.match(/^\/(?:teacher|student)\/classes\/(\d+)/)
  const activeClassId = classMatch?.[1] || searchParams.get('classId') || ''
  const qs = activeClassId ? `?classId=${activeClassId}` : ''

  const items: NavItem[] =
    role === 'teacher'
      ? [
          { href: '/teacher', matchPath: '/teacher', labelKey: 'myClasses', icon: GraduationCap },
          ...(activeClassId
            ? [
                {
                  href: `/teacher/classes/${activeClassId}`,
                  matchPath: `/teacher/classes/${activeClassId}`,
                  labelKey: 'classDashboard' as const,
                  icon: LayoutDashboard,
                },
                { href: `/teacher/students${qs}`, matchPath: '/teacher/students', labelKey: 'students' as const, icon: Users },
                { href: `/teacher/attendance${qs}`, matchPath: '/teacher/attendance', labelKey: 'attendance' as const, icon: CalendarCheck },
                { href: `/teacher/fees${qs}`, matchPath: '/teacher/fees', labelKey: 'fees' as const, icon: Wallet },
                { href: `/teacher/receipts${qs}`, matchPath: '/teacher/receipts', labelKey: 'receipts' as const, icon: Receipt },
                { href: `/teacher/bookings${qs}`, matchPath: '/teacher/bookings', labelKey: 'bookings' as const, icon: Clock },
                { href: `/teacher/materials${qs}`, matchPath: '/teacher/materials', labelKey: 'materials' as const, icon: BookOpen },
                { href: `/teacher/schedule${qs}`, matchPath: '/teacher/schedule', labelKey: 'calendar' as const, icon: CalendarDays },
              ]
            : []),
        ]
      : [
          { href: '/student', matchPath: '/student', labelKey: 'myClasses', icon: GraduationCap },
          ...(activeClassId
            ? [
                {
                  href: `/student/classes/${activeClassId}`,
                  matchPath: `/student/classes/${activeClassId}`,
                  labelKey: 'classDashboard' as const,
                  icon: LayoutDashboard,
                },
                { href: `/student/receipts${qs}`, matchPath: '/student/receipts', labelKey: 'receipts' as const, icon: Receipt },
                { href: `/student/bookings${qs}`, matchPath: '/student/bookings', labelKey: 'bookings' as const, icon: Clock },
                { href: `/student/materials${qs}`, matchPath: '/student/materials', labelKey: 'materials' as const, icon: BookOpen },
                { href: `/student/schedule${qs}`, matchPath: '/student/schedule', labelKey: 'calendar' as const, icon: CalendarDays },
              ]
            : []),
        ]

  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {role === 'teacher' ? t.teacherWorkspace : t.studentPortal}
      </p>
      <ul className="flex flex-col gap-1">
        {items.map((item) => {
          const active = pathname === item.matchPath
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <item.icon className={cn('size-4.5', active && 'text-primary')} aria-hidden="true" />
                {t[item.labelKey]}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function AppShell({
  role,
  userName,
  userSubtitle,
  children,
}: {
  role: 'teacher' | 'student'
  userName?: string
  userSubtitle?: string
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState<Lang>('en')
  const router = useRouter()
  const user = {
    name: userName || (role === 'teacher' ? 'Instructor' : 'Student'),
    subtitle: userSubtitle || (role === 'teacher' ? 'TutorTrack Instructor' : 'TutorTrack Student'),
  }
  const t = translations[lang]

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('tutortrack_lang') : null
    if (saved === 'en' || saved === 'bm') setLang(saved)
  }, [])

  function toggleLang() {
    const next: Lang = lang === 'en' ? 'bm' : 'en'
    setLang(next)
    if (typeof window !== 'undefined') window.localStorage.setItem('tutortrack_lang', next)
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="min-h-dvh bg-background">
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-[2px] lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        id="app-sidebar"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200 lg:translate-x-0',
          open ? 'translate-x-0 shadow-xl' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Logo href={role === 'teacher' ? '/teacher' : '/student'} />
          <button
            type="button"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X className="size-5" />
          </button>
        </div>

        <Suspense fallback={<div className="flex-1 px-3 py-4" />}>
          <SidebarNav role={role} lang={lang} onNavigate={() => setOpen(false)} />
        </Suspense>

        <div className="border-t border-sidebar-border p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <LogOut className="size-4.5" aria-hidden="true" />
            {t.logOut}
          </button>
          <div className="mt-2 flex items-center gap-3 rounded-xl bg-muted/70 p-3">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.subtitle}</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            className="rounded-lg p-2 text-foreground hover:bg-muted lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
            aria-expanded={open}
            aria-controls="app-sidebar"
          >
            <Menu className="size-5" />
          </button>
          <label className="relative hidden max-w-sm flex-1 sm:block">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              placeholder={t.searchPlaceholder}
              className="h-9 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/15"
            />
          </label>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={`Switch language (${lang.toUpperCase()})`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <Languages className="size-3.5 text-primary" aria-hidden="true" />
              {lang === 'en' ? 'EN' : 'BM'}
            </button>
            <Link
              href={role === 'teacher' ? '/teacher' : '/student'}
              className="relative rounded-xl border border-border bg-card p-2 text-muted-foreground hover:text-foreground"
              aria-label="Classes overview"
            >
              <Bell className="size-4.5" />
            </Link>
            <Avatar name={user.name} className="size-9" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  )
}

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Card } from '@/components/shared/card'
import type { ClassroomRecord } from '@/lib/data'

export function ClassContextBar({
  role,
  activeClass,
  classes,
  basePath,
}: {
  role: 'teacher' | 'student'
  activeClass: ClassroomRecord
  classes: ClassroomRecord[]
  basePath: string
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link
          href={`/${role}/classes/${activeClass.id}`}
          className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {activeClass.name}
        </Link>
        <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary">
          {activeClass.code}
        </span>
      </div>
      {classes.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {classes.map((c) => (
            <Link
              key={c.id}
              href={`${basePath}?classId=${c.id}`}
              className={
                c.id === activeClass.id
                  ? 'rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground'
                  : 'rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
              }
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function NoClassEmptyState({ role }: { role: 'teacher' | 'student' }) {
  return (
    <Card className="p-8 text-center">
      <h2 className="text-base font-semibold text-foreground">
        {role === 'teacher' ? 'No classes created yet' : 'No enrolled classes yet'}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {role === 'teacher'
          ? 'Create a class first to manage students, attendance, fees, and materials.'
          : 'Join a class using your teacher’s class code to view receipts, slots, and materials.'}
      </p>
      <Link
        href={role === 'teacher' ? '/teacher' : '/student'}
        className="mt-4 inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        {role === 'teacher' ? 'Go to My Classes' : 'Join a Class'}
      </Link>
    </Card>
  )
}

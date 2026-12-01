import { initials } from '@/lib/data'
import { cn } from '@/lib/utils'

const palette = [
  'bg-indigo-100 text-indigo-700',
  'bg-sky-100 text-sky-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-violet-100 text-violet-700',
]

export function Avatar({ name, className }: { name: string; className?: string }) {
  const color = palette[name.length % palette.length]
  return (
    <span
      aria-hidden="true"
      className={cn('flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold', color, className)}
    >
      {initials(name)}
    </span>
  )
}

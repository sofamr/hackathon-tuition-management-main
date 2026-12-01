import { cn } from '@/lib/utils'

export type BarDatum = {
  label: string
  value: number
  display?: string
  muted?: boolean
}

export function BarChart({
  data,
  max,
  height = 180,
  ariaLabel,
}: {
  data: BarDatum[]
  max?: number
  height?: number
  ariaLabel: string
}) {
  const top = max ?? Math.max(...data.map((d) => d.value), 1)
  return (
    <figure aria-label={ariaLabel} className="w-full">
      <div className="flex items-end gap-1.5 sm:gap-2.5" style={{ height }}>
        {data.map((d) => (
          <div key={d.label} className="group relative flex h-full flex-1 flex-col justify-end">
            <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-medium text-background opacity-0 transition-opacity group-hover:opacity-100">
              {d.display ?? d.value}
            </span>
            <div
              className={cn(
                'w-full rounded-t-md transition-colors',
                d.muted ? 'bg-muted' : 'bg-primary/85 group-hover:bg-primary',
              )}
              style={{ height: `${Math.max((d.value / top) * 100, d.value > 0 ? 3 : 2)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2.5">
        {data.map((d) => (
          <span key={d.label} className="flex-1 text-center text-[11px] text-muted-foreground">
            {d.label}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">
        {data.map((d) => `${d.label}: ${d.display ?? d.value}`).join(', ')}
      </figcaption>
    </figure>
  )
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted', className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
    </div>
  )
}

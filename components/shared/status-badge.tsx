import type { BookingStatus, FeeStatus, ReceiptStatus } from '@/lib/data'
import { cn } from '@/lib/utils'

const styles: Record<FeeStatus | ReceiptStatus | BookingStatus | 'Active' | 'Inactive', string> = {
  Paid: 'bg-success/10 text-success ring-success/20',
  Verified: 'bg-success/10 text-success ring-success/20',
  Approved: 'bg-success/10 text-success ring-success/20',
  Completed: 'bg-primary/10 text-primary ring-primary/20',
  Pending: 'bg-warning/10 text-warning ring-warning/20',
  Requested: 'bg-warning/10 text-warning ring-warning/20',
  Overdue: 'bg-destructive/10 text-destructive ring-destructive/20',
  Rejected: 'bg-destructive/10 text-destructive ring-destructive/20',
  Declined: 'bg-destructive/10 text-destructive ring-destructive/20',
  Active: 'bg-primary/10 text-primary ring-primary/20',
  Inactive: 'bg-muted text-muted-foreground ring-border',
}

export function StatusBadge({ status }: { status: keyof typeof styles }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        styles[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  )
}

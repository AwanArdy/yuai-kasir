import type { DisplayStatus } from '../types'

const statusStyle: Record<DisplayStatus, { label: string; classes: string }> = {
  PENDING: { label: 'Pending', classes: 'bg-surface-container text-on-surface-variant' },
  COOKING: { label: 'Cooking', classes: 'bg-semantic-warning-bg text-semantic-warning-text' },
  READY: { label: 'Ready to Serve', classes: 'bg-semantic-success-bg text-semantic-success-text' },
  DELIVERED: { label: 'Telah Diantar', classes: 'bg-semantic-info-bg text-semantic-info-text' },
}

export function StatusChip({ status }: { status: DisplayStatus }) {
  const s = statusStyle[status]
  return (
    <span className={`px-4 py-0.5 rounded-full text-label-sm font-semibold whitespace-nowrap ${s.classes}`}>
      {s.label}
    </span>
  )
}
/** Converts integer rupiah to "Rp12.500" (plan.md §14.6: no floats, format on UI) */
export function formatRupiah(value: number): string {
  return 'Rp' + value.toLocaleString('id-ID')
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatClock(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
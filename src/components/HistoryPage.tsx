import { useMemo, useState } from 'react'
import type { PaymentMethod, TransactionReceipt, TransactionStatus } from '../types'
import { formatRupiah, formatTime } from '../utils/format'
import { Icon } from './Icon'

type StatusFilter = 'all' | TransactionStatus

const STATUS_STYLE: Record<TransactionStatus, { label: string; classes: string }> = {
  PENDING: { label: 'Pending', classes: 'bg-surface-container text-on-surface-variant' },
  PAID: { label: 'Lunas', classes: 'bg-semantic-success-bg text-semantic-success-text' },
  VOIDED: { label: 'Dibatalkan', classes: 'bg-semantic-danger-bg text-semantic-danger-text' },
  REFUNDED: { label: 'Refund', classes: 'bg-semantic-warning-bg text-semantic-warning-text' },
}

const METHOD_ICON: Record<PaymentMethod, string> = {
  CASH: 'payments',
  QRIS: 'qr_code_2',
  TRANSFER: 'currency_exchange',
  CARD: 'credit_card',
}

const METHOD_LABEL: Record<PaymentMethod, string> = {
  CASH: 'Tunai',
  QRIS: 'QRIS',
  TRANSFER: 'Transfer',
  CARD: 'Kartu',
}

function HistoryRow({ receipt, onView }: { receipt: TransactionReceipt; onView: () => void }) {
  const st = STATUS_STYLE[receipt.status]
  const itemCount = receipt.items.reduce((a, i) => a + i.qty, 0)
  return (
    <button
      onClick={onView}
      className={`w-full text-left px-4 lg:px-5 py-3.5 flex items-center gap-4 border-b border-outline-variant last:border-0 hover:bg-surface-container-low transition-colors ${
        receipt.status !== 'PAID' ? 'opacity-70' : ''
      }`}
    >
      <span className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant flex-none">
        <Icon name={receipt.method ? METHOD_ICON[receipt.method] : 'help'} className="text-[18px]" />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-on-surface truncate">{receipt.invoiceNumber}</p>
        <p className="text-xs text-on-surface-variant">
          {formatTime(receipt.paidAt)} · {itemCount} item ·{' '}
          {receipt.method ? METHOD_LABEL[receipt.method] : '—'}
        </p>
      </div>
      <div className="text-right flex-none">
        <p
          className={`text-sm font-bold font-display ${
            receipt.status !== 'PAID' ? 'line-through text-on-surface-variant' : 'text-on-surface'
          }`}
        >
          {formatRupiah(receipt.total)}
        </p>
        <span
          className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ${st.classes}`}
        >
          {st.label}
        </span>
      </div>
      <Icon name="chevron_right" className="text-[20px] text-on-surface-variant flex-none" />
    </button>
  )
}

interface HistoryPageProps {
  receipts: TransactionReceipt[]
  onViewReceipt: (receipt: TransactionReceipt) => void
}

export function HistoryPage({ receipts, onViewReceipt }: HistoryPageProps) {
  const [filter, setFilter] = useState<StatusFilter>('all')

  const filtered = useMemo(() => {
    if (filter === 'all') return receipts
    return receipts.filter((r) => r.status === filter)
  }, [receipts, filter])

  const tabs: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: 'Semua' },
    { id: 'PAID', label: 'Lunas' },
    { id: 'VOIDED', label: 'Dibatalkan' },
    { id: 'REFUNDED', label: 'Refund' },
  ]

  return (
    <section className="flex-1 flex flex-col bg-background p-4 lg:p-6 gap-5 overflow-hidden min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-on-surface">History</h2>
        <div className="flex gap-2 overflow-x-auto hide-scroll">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                filter === t.id
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-transparent text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-surface border border-outline-variant rounded-xl shadow-card min-h-0 hide-scroll">
        {filtered.map((r) => (
          <HistoryRow key={r.id} receipt={r} onView={() => onViewReceipt(r)} />
        ))}
        {filtered.length === 0 && (
          <div className="py-16 text-center text-on-surface-variant">
            <Icon name="history" className="text-[32px] mx-auto mb-2" />
            <p className="text-sm">Belum ada transaksi pada kategori ini</p>
          </div>
        )}
      </div>
    </section>
  )
}
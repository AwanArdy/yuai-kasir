import { useState } from 'react'
import type { CartItem, PaymentMethod } from '../types'
import { formatRupiah } from '../utils/format'
import { Icon } from './Icon'

interface PaymentModalProps {
  cart: CartItem[]
  subtotal: number
  discount: number
  tax: number
  total: number
  busy: boolean
  error: string | null
  /** Link Midtrans Snap saat tagihan QRIS aktif — menunggu pembayaran. */
  qrisUrl?: string | null
  onClearError: () => void
  onConfirm: (method: PaymentMethod, amountReceived: number) => void
  onClose: () => void
}

const METHODS: { id: PaymentMethod; label: string; icon: string }[] = [
  { id: 'CASH', label: 'Cash', icon: 'payments' },
  { id: 'QRIS', label: 'QRIS', icon: 'qr_code_2' },
  { id: 'TRANSFER', label: 'Transfer', icon: 'currency_exchange' },
  { id: 'CARD', label: 'Kartu', icon: 'credit_card' },
]

function KeyButton({ label, onClick, danger }: { label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`h-12 rounded-lg border border-outline-variant text-lg font-semibold text-on-surface hover:bg-surface-container transition-colors active:scale-[0.97] ${
        danger ? 'bg-surface-container text-error-strong' : 'bg-surface-container-low'
      }`}
    >
      {label}
    </button>
  )
}

export function PaymentModal({
  cart,
  subtotal,
  discount,
  tax,
  total,
  busy,
  error,
  qrisUrl,
  onClearError,
  onConfirm,
  onClose,
}: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('CASH')
  const [amountStr, setAmountStr] = useState('')

  const amount = parseInt(amountStr || '0', 10)
  const canPay = method === 'CASH' ? amount >= total : true
  const itemCount = cart.reduce((a, i) => a + i.qty, 0)

  const press = (key: string) => {
    if (amountStr.length >= 10) return
    setAmountStr((prev) => {
      if (prev === '0') return key === '00' ? '0' : key
      return prev + key
    })
  }

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-xl shadow-overlay w-full max-w-md max-h-[92vh] overflow-y-auto hide-scroll">
        <div className="sticky top-0 bg-surface flex items-center justify-between px-5 py-4 border-b border-outline-variant z-10">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-on-surface">Pembayaran</h2>
            <span className="text-xs font-semibold bg-surface-container text-on-surface-variant px-2.5 py-1 rounded-full">
              {itemCount} items
            </span>
          </div>
          <button
            onClick={onClose}
            disabled={busy}
            className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-container text-on-surface-variant"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="bg-background rounded-xl p-4 flex flex-col gap-1 border border-outline-variant">
            <div className="flex justify-between text-sm text-on-surface-variant">
              <span>Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-on-surface-variant">
              <span>Tax (10%)</span>
              <span>{formatRupiah(tax)}</span>
            </div>
            <div className="flex justify-between text-sm text-on-surface-variant">
              <span>Discount</span>
              <span className="text-error-strong">-{formatRupiah(discount)}</span>
            </div>
            <div className="flex justify-between items-center mt-1 pt-2 border-t border-outline-variant">
              <span className="text-lg font-semibold text-on-surface">Total</span>
              <span className="text-2xl font-display font-bold text-primary-strong">{formatRupiah(total)}</span>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-semantic-danger-bg text-semantic-danger-text px-3 py-2.5 text-sm">
              <Icon name="error" className="text-[18px] flex-none" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold">{error}</p>
                <p className="text-xs mt-0.5">Periksa kembali dan coba lagi.</p>
              </div>
              <button
                onClick={onClearError}
                className="w-6 h-6 flex-none flex items-center justify-center rounded-md hover:bg-black/5 text-semantic-danger-text"
                title="Tutup"
              >
                <Icon name="close" className="text-[16px]" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-4 gap-2">
            {METHODS.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setMethod(m.id)
                  setAmountStr('')
                }}
                className={`flex flex-col items-center gap-1 py-3 rounded-xl border-2 transition-all ${
                  method === m.id
                    ? 'border-primary text-primary-strong bg-surface-container-low'
                    : 'border-outline-variant text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <Icon name={m.icon} className="text-[22px]" filled={method === m.id} />
                <span className="text-xs font-semibold">{m.label}</span>
              </button>
            ))}
          </div>

          {method === 'CASH' ? (
            <>
              <div className="rounded-xl border border-outline-variant p-4 text-center bg-surface-container-low/40">
                <p className="text-xs font-medium uppercase tracking-wider text-on-surface-variant mb-1">
                  Uang Diterima
                </p>
                <p
                  className={`font-display text-4xl font-bold ${
                    amount >= total ? 'text-semantic-success-text' : 'text-on-surface'
                  }`}
                >
                  {formatRupiah(amount)}
                </p>
                <p className="text-sm text-on-surface-variant mt-1">
                  Kembalian:{' '}
                  <span className={`font-semibold ${amount >= total ? 'text-semantic-success-text' : 'text-error-strong'}`}>
                    {formatRupiah(Math.max(0, amount - total))}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
                  <KeyButton key={n} label={n} onClick={() => press(n)} />
                ))}
                <KeyButton label="C" danger onClick={() => setAmountStr('')} />
                <KeyButton label="0" onClick={() => press('0')} />
                <KeyButton label="00" onClick={() => press('00')} />
                <button
                  onClick={() => setAmountStr(String(total))}
                  className="col-span-3 h-12 rounded-lg bg-surface-container border border-primary text-primary-strong text-sm font-semibold hover:bg-surface-container-low transition-colors"
                >
                  Uang Pas
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-outline-variant p-4">
              <div className="flex items-center gap-2 text-semantic-success-text">
                <Icon name="check_circle" className="text-[20px]" filled />
                <p className="text-sm font-medium">
                  Pay via {method} — {formatRupiah(total)}
                </p>
              </div>
              <p className="text-xs text-on-surface-variant mt-1">
                Saat backend tersedia, akan diverifikasi lewat POST /transactions/:id/pay.
              </p>
            </div>
          )}

          {qrisUrl && (
            <div className="flex items-center gap-3 rounded-xl border border-primary bg-surface-container-low px-3 py-2.5">
              <Icon name="qr_code_2" className="text-[22px] text-primary-strong flex-none" filled />
              <div className="text-sm min-w-0">
                <p className="font-semibold text-on-surface">Menunggu pembayaran QRIS…</p>
                <a
                  href={qrisUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-primary-strong underline"
                >
                  Buka halaman pembayaran
                </a>
              </div>
            </div>
          )}

          <button
            onClick={() => onConfirm(method, amount)}
            disabled={!canPay || busy}
            className="w-full h-14 bg-primary text-on-primary rounded-xl text-lg font-bold flex items-center justify-center gap-2 hover:bg-primary-hover shadow-card active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {busy ? (
              <Icon name="progress_activity" className="text-[22px] animate-spin" />
            ) : (
              <Icon name="verified" className="text-[22px]" />
            )}
            Konfirmasi Pembayaran
          </button>
          <p className="text-xs text-center text-on-surface-variant -mt-1">
            {method === 'CASH'
              ? amount >= total
                ? 'Nominal valid · transaksi akan diproses'
                : 'Nominal kurang dari total penjualan'
              : 'Transaksi akan di-set PAID oleh backend'}
          </p>
        </div>
      </div>
    </div>
  )
}

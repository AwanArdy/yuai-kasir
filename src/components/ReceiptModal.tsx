import { useLayoutEffect, useRef, useState } from 'react'
import type { TransactionReceipt } from '../types'
import { formatRupiah, formatTime } from '../utils/format'
import { Icon } from './Icon'

interface ReceiptModalProps {
  receipt: TransactionReceipt
  onClose: () => void
  closeLabel?: string
}

export function ReceiptModal({ receipt, onClose, closeLabel = 'Transaksi Baru' }: ReceiptModalProps) {
  const [phase, setPhase] = useState<'idle' | 'printing' | 'done'>('idle')
  const [revealed, setRevealed] = useState(false)
  const [paperH, setPaperH] = useState(0)
  const paperRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (phase === 'idle' && paperRef.current) {
      setPaperH(paperRef.current.offsetHeight)
    }
  }, [phase])

  const startPrint = () => {
    setPhase('printing')
    requestAnimationFrame(() => requestAnimationFrame(() => setRevealed(true)))
  }

  const resetPrint = () => {
    setRevealed(false)
    setPhase('idle')
  }

  const duration = Math.min(3200, Math.max(1800, Math.round(paperH * 2.2)))

  const paper = (
    <>
      <div className="p-5 border-b border-dashed border-outline-variant text-center">
        <div className="w-14 h-14 rounded-full bg-secondary-container mx-auto flex items-center justify-center mb-3">
          <Icon name="check" className="text-[30px] text-on-secondary-container" filled />
        </div>
        <h2 className="text-2xl font-display font-bold text-on-surface">Struk Pembayaran</h2>
        <p className="text-sm text-on-surface-variant mt-1">{receipt.invoiceNumber}</p>
        <p className="text-xs text-on-surface-variant mt-0.5">
          {formatTime(receipt.paidAt)} · {receipt.method ?? '—'} · {receipt.customer}
        </p>
      </div>

      <div className="p-5">
        {receipt.items.map((item) => (
          <div
            key={item.productId}
            className="flex justify-between items-center py-1.5 border-b border-dashed border-outline-variant text-sm"
          >
            <div className="min-w-0">
              <p>
                {item.name} <span className="text-on-surface-variant">× {item.qty}</span>
              </p>
              <p className="text-xs text-on-surface-variant">{formatRupiah(item.unitPrice)}</p>
            </div>
            <span className="font-semibold flex-none">{formatRupiah(item.unitPrice * item.qty)}</span>
          </div>
        ))}

        <div className="flex flex-col gap-1 mt-3 text-sm text-on-surface-variant">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="text-on-surface">{formatRupiah(receipt.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax (10%)</span>
            <span className="text-on-surface">{formatRupiah(receipt.tax)}</span>
          </div>
          <div className="flex justify-between">
            <span>Discount</span>
            <span className="text-error-strong">-{formatRupiah(receipt.discount)}</span>
          </div>
          <div className="flex justify-between mt-1 pt-2 border-t border-outline-variant text-base">
            <span className="font-semibold text-on-surface">Total</span>
            <span className="font-display font-bold text-primary-strong">{formatRupiah(receipt.total)}</span>
          </div>
        </div>

        {receipt.method === 'CASH' && (
          <div className="flex flex-col gap-1 mt-2 pt-2 border-t border-outline-variant text-sm text-on-surface-variant">
            <div className="flex justify-between">
              <span>Uang diterima</span>
              <span className="text-on-surface">{formatRupiah(receipt.amountReceived)}</span>
            </div>
            <div className="flex justify-between">
              <span>Kembalian</span>
              <span className="font-semibold text-semantic-success-text">{formatRupiah(receipt.change)}</span>
            </div>
          </div>
        )}
      </div>
    </>
  )

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-surface rounded-xl shadow-overlay w-full max-w-md max-h-[92vh] overflow-y-auto hide-scroll receipt-print">
        {phase === 'idle' ? (
          <>
            <div ref={paperRef}>{paper}</div>

            <div className="p-5 pt-0 flex flex-col gap-2">
              <button
                onClick={onClose}
                className="w-full h-12 bg-primary text-on-primary rounded-xl text-lg font-bold flex items-center justify-center gap-2 hover:bg-primary-hover transition-colors"
              >
                <Icon name={closeLabel === 'Tutup' ? 'close' : 'check_circle'} className="text-[20px]" />
                {closeLabel}
              </button>
              <button
                onClick={startPrint}
                className="w-full h-11 bg-surface border border-outline-variant text-on-surface text-sm font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-surface-container transition-colors"
              >
                <Icon name="print" className="text-[18px]" />
                Cetak Struk
              </button>
            </div>
          </>
        ) : (
          <div className="p-5 flex flex-col items-center">
            <div className="flex flex-col items-center relative z-10">
              <div className="w-72 h-14 bg-inverse-surface rounded-xl flex items-center justify-center relative">
                <Icon name="print" className="text-[26px] text-inverse-on-surface" filled />
                <span
                  className={`absolute right-3 top-3 w-2 h-2 rounded-full ${
                    phase === 'done' ? 'bg-semantic-success' : 'bg-semantic-warning animate-pulse'
                  }`}
                />
              </div>
              <div className="w-72 h-2.5 bg-inverse-surface rounded-b-lg" />
            </div>

            <div
              className="w-60 max-w-full bg-white border-x border-b border-outline-variant shadow-card"
              style={{
                maxHeight: revealed ? paperH : 0,
                transition: `max-height ${duration}ms linear`,
              }}
              onTransitionEnd={(e) => {
                if (e.propertyName === 'max-height') setPhase('done')
              }}
            >
              {paper}
            </div>

            <p className="mt-4 h-5 text-sm font-medium text-on-surface-variant">
              {phase === 'done' ? 'Struk selesai dicetak' : 'Mencetak…'}
            </p>

            <div className="mt-2 w-full min-h-[44px]">
              {phase === 'done' && (
                <div className="flex gap-2">
                  <button
                    onClick={resetPrint}
                    className="flex-1 h-11 bg-surface border border-outline-variant text-on-surface text-sm font-semibold rounded-xl hover:bg-surface-container transition-colors"
                  >
                    <span className="flex items-center justify-center gap-1.5">
                      <Icon name="refresh" className="text-[18px]" />
                      Cetak Lagi
                    </span>
                  </button>
                  <button
                    onClick={onClose}
                    className="flex-1 h-11 bg-primary text-on-primary rounded-xl text-sm font-bold hover:bg-primary-hover transition-colors"
                  >
                    Selesai
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
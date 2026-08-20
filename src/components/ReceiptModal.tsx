import type { TransactionReceipt } from '../types'
import { formatRupiah, formatTime } from '../utils/format'
import { Icon } from './Icon'

interface ReceiptModalProps {
  receipt: TransactionReceipt
  onClose: () => void
}

export function ReceiptModal({ receipt, onClose }: ReceiptModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-[2px] flex items-center justify-center p-4">
<div className="bg-surface rounded-xl shadow-overlay w-full max-w-md max-h-[92vh] overflow-y-auto hide-scroll receipt-print">
        <div className="p-5 border-b border-dashed border-outline-variant text-center">
          <div className="w-14 h-14 rounded-full bg-secondary-container mx-auto flex items-center justify-center mb-3 print:hidden">
            <Icon name="check" className="text-[30px] text-on-secondary-container" filled />
          </div>
          <h2 className="text-2xl font-display font-bold text-on-surface">Struk Pembayaran</h2>
          <p className="text-sm text-on-surface-variant mt-1">{receipt.invoiceNumber}</p>
          <p className="text-xs text-on-surface-variant mt-0.5">
            {formatTime(receipt.paidAt)} · {receipt.method} · {receipt.customer}
          </p>
        </div>

        <div className="p-5">
          {receipt.items.map((item) => (
            <div key={item.productId} className="flex justify-between items-center py-1.5 border-b border-dashed border-outline-variant text-sm">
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

        <div className="p-5 pt-0 flex flex-col gap-2">
          <button
            onClick={onClose}
            className="w-full h-12 bg-primary text-on-primary rounded-xl text-lg font-bold flex items-center justify-center gap-2 hover:bg-primary-hover transition-colors"
          >
            <Icon name="check_circle" className="text-[20px]" />
            Transaksi Baru
          </button>
          <button
            onClick={() => window.print()}
            className="w-full h-11 bg-surface border border-outline-variant text-on-surface text-sm font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-surface-container transition-colors"
          >
            <Icon name="print" className="text-[18px]" />
            Print Struk
          </button>
        </div>
      </div>
    </div>
  )
}
import { useState } from 'react'
import type { CartItem } from '../types'
import { formatRupiah } from '../utils/format'
import { Icon } from './Icon'

interface OrderSidebarProps {
  cart: CartItem[]
  note: string
  discount: number
  subtotal: number
  tax: number
  total: number
  customerName: string
  customerTable: string
  onCustomerChange: (name: string, table: string) => void
  onRemoveItem: (productId: string) => void
  onClear: () => void
  onNoteChange: (value: string) => void
  onApplyPromo: () => void
  onCheckout: () => void
  busy: boolean
}

export function OrderSidebar({
  cart,
  note,
  discount,
  subtotal,
  tax,
  total,
  customerName,
  customerTable,
  onCustomerChange,
  onRemoveItem,
  onClear,
  onNoteChange,
  onApplyPromo,
  onCheckout,
  busy,
}: OrderSidebarProps) {
  const [promoCode, setPromoCode] = useState('')
  const [promoOk, setPromoOk] = useState(false)
  const [promoError, setPromoError] = useState('')
  const [noteOpen, setNoteOpen] = useState(false)
  const [customerEditOpen, setCustomerEditOpen] = useState(false)
  const totalCount = cart.reduce((acc, i) => acc + i.qty, 0)

  const apply = () => {
    const ok = promoCode.trim().toUpperCase() === 'TERATUR10'
    setPromoOk(ok)
    setPromoError(ok ? '' : 'Kode promo tidak valid')
    if (ok) onApplyPromo()
  }

  return (
    <aside className="w-full md:w-[360px] xl:w-[420px] flex-none bg-surface border-l border-outline-variant flex flex-col h-full">
      <div className="px-4 py-3.5 border-b border-outline-variant flex justify-between items-center flex-none">
        <h2 className="text-xl font-bold text-on-surface">Order Detail</h2>
        <div className="flex gap-3 items-center">
          <span className="text-xs font-semibold bg-surface-container text-on-surface-variant px-3 py-1 rounded-full">
            {totalCount} {totalCount === 1 ? 'Item' : 'Items'}
          </span>
          <button
            onClick={onClear}
            disabled={cart.length === 0}
            className="text-error-strong text-sm font-medium hover:underline disabled:opacity-40 disabled:no-underline transition-opacity"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between flex-none bg-surface-container-low/40">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface">
            <Icon name="person" className="text-[18px]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-on-surface">{customerName}</p>
            <p className="text-xs text-on-surface-variant">{customerTable}</p>
          </div>
        </div>
        <button
          onClick={() => setCustomerEditOpen((v) => !v)}
          className="px-2 py-1.5 text-primary-strong hover:bg-surface-container rounded-lg transition-colors"
          title="Ganti pelanggan"
        >
          <Icon name="swap_horiz" className="text-[18px]" />
        </button>
      </div>

      {customerEditOpen && (
        <div className="px-4 py-3 border-b border-outline-variant flex flex-col gap-2 flex-none bg-surface-container-low/40">
          <div className="flex items-center gap-2">
            <input
              value={customerName}
              onChange={(e) => onCustomerChange(e.target.value, customerTable)}
              autoFocus
              placeholder="Nama pelanggan"
              className="flex-1 px-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
            <input
              value={customerTable}
              onChange={(e) => onCustomerChange(customerName, e.target.value)}
              placeholder="Meja/Takeaway"
              className="w-32 px-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
            <button
              onClick={() => setCustomerEditOpen(false)}
              className="w-9 h-9 flex-none flex items-center justify-center rounded-lg bg-primary text-on-primary hover:bg-primary-hover transition-colors"
              title="Selesai"
            >
              <Icon name="check" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3 hide-scroll">
        {cart.map((item) => (
          <div
            key={item.productId}
            className="group flex items-center gap-3 py-2 border-b border-outline-variant last:border-0"
          >
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-12 h-12 rounded-lg object-cover flex-none border border-outline-variant"
            />
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-on-surface truncate">{item.name}</h4>
              <p className="text-xs text-on-surface-variant">
                {formatRupiah(item.unitPrice)} × {item.qty}
              </p>
            </div>
            <span className="text-sm font-bold text-on-surface font-display flex-none">
              {formatRupiah(item.unitPrice * item.qty)}
            </span>
            <button
              onClick={() => onRemoveItem(item.productId)}
              className="w-7 h-7 flex items-center justify-center rounded-md text-on-surface-variant opacity-0 group-hover:opacity-100 hover:bg-error-container hover:text-error-strong transition-all"
              title="Hapus item"
            >
              <Icon name="close" className="text-[16px]" />
            </button>
          </div>
        ))}
        {cart.length === 0 && (
          <div className="py-14 text-center text-on-surface-variant">
            <Icon name="shopping_cart" className="text-[36px] mx-auto mb-2 text-outline" />
            <p className="text-sm">Keranjang masih kosong</p>
            <p className="text-xs mt-1">Pilih menu untuk memulai transaksi</p>
          </div>
        )}

        {noteOpen ? (
          <div className="flex items-center gap-2">
            <input
              value={note}
              onChange={(e) => onNoteChange(e.target.value)}
              autoFocus
              placeholder="Catatan pesanan..."
              className="flex-1 px-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
            <button
              onClick={() => setNoteOpen(false)}
              className="w-9 h-9 flex-none flex items-center justify-center rounded-lg bg-surface border border-outline-variant text-on-surface hover:bg-surface-container transition-colors"
              title="Selesai"
            >
              <Icon name="check" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setNoteOpen(true)}
            className="flex items-center justify-center gap-1.5 text-primary-strong text-sm font-semibold py-2 border border-dashed border-primary rounded-lg hover:bg-surface-container transition-colors w-full"
          >
            <Icon name="edit_note" className="text-[18px]" />
            <span className="truncate">{note ? note : 'Add Order Note'}</span>
          </button>
        )}
      </div>

      <div className="bg-surface-container-low/40 px-4 py-4 flex flex-col gap-3 flex-none border-t border-outline-variant">
        <div className="flex gap-2">
          <input
            value={promoCode}
            onChange={(e) => {
              setPromoCode(e.target.value)
              setPromoOk(false)
              setPromoError('')
            }}
            placeholder="Enter promo code"
            className="flex-1 px-3 py-2.5 bg-surface border border-outline-variant rounded-lg text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
          <button
            onClick={apply}
            className="px-4 py-2.5 bg-surface border border-outline-variant text-on-surface text-sm font-semibold rounded-lg hover:bg-surface-container transition-colors"
          >
            Apply
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-sm text-on-surface-variant">
            <span>Subtotal</span>
            <span className="font-semibold text-on-surface">{formatRupiah(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-on-surface-variant">
            <span>Tax (10%)</span>
            <span className="font-semibold text-on-surface">{formatRupiah(tax)}</span>
          </div>
          <div className="flex justify-between text-sm text-on-surface-variant">
            <span>Discount</span>
            <span className={`font-semibold ${discount > 0 ? 'text-error-strong' : 'text-on-surface'}`}>
              -{formatRupiah(discount)}
            </span>
          </div>
          <div className="w-full h-px bg-outline-variant my-1" />
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold text-on-surface">Total Amount</span>
            <span className="text-2xl font-display font-bold text-primary-strong">{formatRupiah(total)}</span>
          </div>
        </div>

        <button
          onClick={onCheckout}
          disabled={cart.length === 0 || busy}
          className="w-full h-14 bg-primary text-on-primary rounded-xl text-lg font-bold flex items-center justify-center gap-2 hover:bg-primary-hover shadow-card mt-1 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {busy ? (
            <Icon name="progress_activity" className="text-[22px] animate-spin" />
          ) : (
            <Icon name="payment" className="text-[22px]" />
          )}
          Payment Process
        </button>
        {promoOk ? (
          <p className="text-xs text-semantic-success-text font-medium text-center -mt-1.5">
            Promo TERATUR10 aktif (−10%)
          </p>
        ) : promoError ? (
          <p className="text-xs text-semantic-danger-text font-medium text-center -mt-1.5">
            {promoError}
          </p>
        ) : null}
      </div>
    </aside>
  )
}
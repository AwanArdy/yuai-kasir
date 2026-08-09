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
  onRemoveItem,
  onClear,
  onNoteChange,
  onApplyPromo,
  onCheckout,
  busy,
}: OrderSidebarProps) {
  const [promoCode, setPromoCode] = useState('')
  const [promoOk, setPromoOk] = useState(false)
  const totalCount = cart.reduce((acc, i) => acc + i.qty, 0)

  const apply = () => {
    const ok = promoCode.trim().toUpperCase() === 'TERATUR10'
    setPromoOk(ok)
    onApplyPromo()
  }

  return (
    <aside className="bg-surface border-l border-outline-variant min-w-[320px] max-w-[420px] w-full md:w-[36%] flex flex-col h-full">
      <div className="p-4 border-b border-outline-variant flex justify-between items-center flex-none">
        <h2 className="text-xl font-semibold text-on-surface">Order Detail</h2>
        <div className="flex gap-3 items-center">
          <span className="text-xs font-semibold bg-surface-container text-on-surface px-3 py-1 rounded-full">
            {totalCount} {totalCount === 1 ? 'Item' : 'Items'}
          </span>
          <button
            onClick={onClear}
            disabled={cart.length === 0}
            className="text-red-600 text-sm font-medium hover:underline disabled:opacity-40 disabled:no-underline"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between flex-none bg-background">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface">
            <Icon name="person" className="text-[16px]" />
          </div>
          <div>
            <p className="text-sm font-medium text-on-surface">Walk-in Customer</p>
            <p className="text-sm text-on-surface-variant">Table 05</p>
          </div>
        </div>
        <button className="px-2 py-1 text-primary hover:bg-surface-container rounded-md transition-colors">
          <Icon name="edit" className="text-[20px]" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 hide-scroll">
        {cart.map((item) => (
          <div key={item.productId} className="flex items-center gap-3 pb-3 border-b border-outline-variant group">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-12 h-12 rounded-lg object-cover flex-none"
            />
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-on-surface truncate">{item.name}</h4>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-on-surface-variant">Qty: {item.qty}</span>
                <button
                  onClick={() => onRemoveItem(item.productId)}
                  className="text-on-surface-variant hover:text-error transition-colors"
                  title="Hapus item"
                >
                  <Icon name="close" className="text-[16px]" />
                </button>
              </div>
            </div>
            <span className="text-sm font-bold text-on-surface flex-none font-display">
              {formatRupiah(item.unitPrice * item.qty)}
            </span>
          </div>
        ))}
        {cart.length === 0 && (
          <div className="py-16 text-center text-on-surface-variant">
            <Icon name="shopping_cart" className="text-[36px] mx-auto mb-2 text-outline" />
            <p className="text-sm">Keranjang masih kosong</p>
            <p className="text-xs mt-1">Pilih menu untuk memulai transaksi</p>
          </div>
        )}
        <button
          onClick={() => onNoteChange(prompt('Catatan pesanan:') ?? '')}
          className="flex items-center justify-center gap-1.5 text-primary text-sm font-semibold py-2 border border-dashed border-primary-fixed-dim rounded-lg hover:bg-surface-container transition-colors w-full mt-1"
        >
          <Icon name="edit_note" className="text-[18px]" />
          {note ? note : 'Add Order Note'}
        </button>
      </div>

      <div className="bg-background p-4 flex flex-col gap-3 flex-none border-t border-outline-variant">
        <div className="flex gap-2">
          <input
            value={promoCode}
            onChange={(e) => {
              setPromoCode(e.target.value)
              setPromoOk(false)
            }}
            placeholder="Enter promo code"
            className="flex-1 px-3 py-2.5 bg-surface border border-outline-variant rounded-md text-sm placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
          <button
            onClick={apply}
            className="px-4 py-2.5 bg-surface border border-outline-variant text-on-surface text-sm font-semibold rounded-md hover:bg-surface-container transition-colors"
          >
            Apply
          </button>
        </div>
        {promoOk && (
          <p className="text-xs text-secondary font-medium">Promo TERATUR10 berhasil terpasang (−10%)</p>
        )}

        <div className="flex flex-col gap-1.5 mt-1">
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
            <span className="font-semibold text-error">-{formatRupiah(discount)}</span>
          </div>
          <div className="w-full h-px bg-outline-variant my-1" />
          <div className="flex justify-between items-center">
            <span className="text-xl font-semibold text-on-surface">Total Amount</span>
            <span className="text-2xl font-display font-bold text-primary">{formatRupiah(total)}</span>
          </div>
        </div>

        <button
          onClick={onCheckout}
          disabled={cart.length === 0 || busy}
          className="w-full h-14 bg-primary text-on-primary rounded-lg text-xl font-semibold flex items-center justify-center gap-2 hover:bg-primary-container shadow-card mt-1 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {busy ? (
            <Icon name="progress_activity" className="text-[22px] animate-spin" />
          ) : (
            <Icon name="payment" className="text-[22px]" />
          )}
          Payment Process
        </button>
      </div>
    </aside>
  )
}
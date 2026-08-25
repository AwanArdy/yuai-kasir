import { useEffect, useMemo, useState } from 'react'
import { CloseShiftModal, type ActiveSession } from './components/CloseShiftModal'
import { HistoryPage } from './components/HistoryPage'
import { MenuGrid } from './components/MenuGrid'
import { OpenShiftModal, type OpenSessionData } from './components/OpenShiftModal'
import { OrderListPage } from './components/OrderListPage'
import { OrderSidebar } from './components/OrderSidebar'
import { PaymentModal } from './components/PaymentModal'
import { ReceiptModal } from './components/ReceiptModal'
import { TopNav } from './components/TopNav'
import {
  createTransaction,
  fetchActiveOrders,
  fetchCategories,
  fetchProducts,
  fetchTransactionHistory,
  markOrderDelivered,
  payTransaction,
  pollPaymentStatus,
  ApiError,
} from './services/api'
import { randomUUID } from './utils/random'
import type {
  ActiveOrder,
  CartItem,
  Category,
  FulfillmentType,
  PaymentMethod,
  Product,
  TransactionReceipt,
} from './types'

const TAX_RATE = 0.1

export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [allCategories, setAllCategories] = useState<Category[]>([{ id: 'all', name: 'All Menu' }])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [session, setSession] = useState<ActiveSession | null>(null)
  const [closeShiftOpen, setCloseShiftOpen] = useState(false)
  const [view, setView] = useState<'pos' | 'orders' | 'history'>('pos')
  const [orders, setOrders] = useState<ActiveOrder[]>([])
  const [history, setHistory] = useState<TransactionReceipt[]>([])

  const [cart, setCart] = useState<CartItem[]>([])
  const [note, setNote] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)
  const [customerName, setCustomerName] = useState('Walk-in Customer')
  const [customerTable, setCustomerTable] = useState('Table 05')

  const [busy, setBusy] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [payError, setPayError] = useState<string | null>(null)
  const [qrisUrl, setQrisUrl] = useState<string | null>(null)
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<TransactionReceipt | null>(null)
  const [viewReceipt, setViewReceipt] = useState<TransactionReceipt | null>(null)
  const [refreshTick, setRefreshTick] = useState(0)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    let alive = true
    fetchCategories().then((cats) => {
      if (!alive) return
      setAllCategories([{ id: 'all', name: 'All Menu' }, ...cats])
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true
    fetchActiveOrders().then((ords) => {
      if (alive) setOrders(ords)
    })
    fetchTransactionHistory().then((recs) => {
      if (alive) setHistory(recs)
    })
    return () => {
      alive = false
    }
  }, [refreshTick])

  useEffect(() => {
    let alive = true
    fetchProducts({ search, categoryId: selectedCategory }).then((data) => {
      if (alive) setProducts(data)
    })
    return () => {
      alive = false
    }
  }, [search, selectedCategory, refreshTick])

  const subtotal = useMemo(() => cart.reduce((acc, i) => acc + i.unitPrice * i.qty, 0), [cart])
  const discount = useMemo(
    () => (promoApplied ? Math.round(subtotal * 0.1) : 0),
    [promoApplied, subtotal],
  )
  const tax = useMemo(() => Math.round(subtotal * TAX_RATE), [subtotal])
  const total = subtotal + tax - discount

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.id)
      if (existing) {
        if (existing.qty >= product.stock) return prev
        return prev.map((c) => (c.productId === product.id ? { ...c, qty: c.qty + 1 } : c))
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          unitPrice: product.price,
          qty: 1,
          imageUrl: product.imageUrl,
        },
      ]
    })
  }

  const removeOne = (productId: string) => {
    setCart((prev) =>
      prev
        .map((c) => (c.productId === productId ? { ...c, qty: c.qty - 1 } : c))
        .filter((c) => c.qty > 0),
    )
  }

  const setQty = (productId: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((c) => c.productId !== productId)
        : prev.map((c) => (c.productId === productId ? { ...c, qty } : c)),
    )
  }

  const clearCart = () => {
    setCart([])
    setNote('')
    setPromoApplied(false)
  }

  const handleCheckout = async () => {
    setPayError(null)
    setIdempotencyKey(randomUUID())
    setPaymentOpen(true)
  }

  const handleConfirmPayment = async (method: PaymentMethod, amountReceived: number) => {
    setBusy(true)
    setPayError(null)
    setQrisUrl(null)
    try {
      const key = idempotencyKey ?? randomUUID()
      const tx = await createTransaction({
        items: cart,
        discount,
        customer: customerName,
        table: customerTable,
        idempotencyKey: key,
      })
      const result = await payTransaction({ transactionId: tx.id, method, amountReceived })
      // QRIS → tautan Snap ditampilkan lalu status dipoll sampai lunas.
      let receipt: TransactionReceipt
      if ('snapToken' in result) {
        setQrisUrl(result.redirectUrl)
        receipt = await pollPaymentStatus(tx.id)
      } else {
        receipt = result
      }
      setReceipt(receipt)
      setPaymentOpen(false)
      clearCart()
      setIdempotencyKey(null)
      setRefreshTick((t) => t + 1)
    } catch (err) {
      console.error('[pay]', err)
      const apiErr = err instanceof ApiError ? err : null
      if (apiErr?.code === 'INSUFFICIENT_STOCK') setRefreshTick((t) => t + 1)
      setPayError(
        apiErr?.code === 'INSUFFICIENT_STOCK'
          ? apiErr.message
          : (apiErr?.message ??
            'Terjadi kesalahan saat memproses pembayaran. Silakan coba lagi.'),
      )
      setQrisUrl(null)
    } finally {
      setBusy(false)
    }
  }

  const handleApplyPromo = () => setPromoApplied(true)

  const handleOpenSession = (data: OpenSessionData) => {
    setSession(data)
  }

  const handleCloseShiftFinish = () => {
    setCloseShiftOpen(false)
    setSession(null)
  }

  const handleMarkDelivered = async (orderId: string, fulfillment: FulfillmentType) => {
    try {
      await markOrderDelivered(orderId, fulfillment)
      setRefreshTick((t) => t + 1)
    } catch (err) {
      console.error('[deliver]', err)
    }
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <TopNav
        date={now}
        employeeName={session?.employeeName ?? ''}
        openingCash={session?.openingCash ?? 0}
        view={view}
        onNavigate={setView}
        onCloseShift={session ? () => setCloseShiftOpen(true) : undefined}
      />

      <main className="flex-1 flex overflow-hidden w-full max-w-[1920px] mx-auto">
        {view === 'pos' ? (
          <>
            <section className="flex-[7] flex flex-col bg-background p-4 lg:p-6 gap-6 overflow-hidden min-w-0">
              <MenuGrid
                products={products}
                categories={allCategories}
                selectedCategoryId={selectedCategory}
                search={search}
                onSearchChange={setSearch}
                cart={cart}
                onAdd={addToCart}
                onRemoveOne={removeOne}
                onCategoryChange={setSelectedCategory}
              />
            </section>

            <OrderSidebar
              cart={cart}
              note={note}
              discount={discount}
              subtotal={subtotal}
              tax={tax}
              total={total}
              customerName={customerName}
              customerTable={customerTable}
              onCustomerChange={(name, table) => {
                setCustomerName(name)
                setCustomerTable(table)
              }}
              onRemoveItem={(productId) => setQty(productId, 0)}
              onClear={clearCart}
              onNoteChange={setNote}
              onApplyPromo={handleApplyPromo}
              onCheckout={handleCheckout}
              busy={busy}
            />
          </>
        ) : view === 'orders' ? (
          <OrderListPage orders={orders} onMarkDelivered={handleMarkDelivered} />
        ) : (
          <HistoryPage receipts={history} onViewReceipt={setViewReceipt} />
        )}
      </main>

      {!session && <OpenShiftModal onOpen={handleOpenSession} />}

      {closeShiftOpen && session && (
        <CloseShiftModal session={session} onFinish={handleCloseShiftFinish} />
      )}

      {paymentOpen && (
        <PaymentModal
          cart={cart}
          subtotal={subtotal}
          discount={discount}
          tax={tax}
          total={total}
          busy={busy}
          error={payError}
          qrisUrl={qrisUrl}
          onClearError={() => setPayError(null)}
          onConfirm={handleConfirmPayment}
          onClose={() => {
            setPaymentOpen(false)
            setPayError(null)
            setQrisUrl(null)
          }}
        />
      )}

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}

      {viewReceipt && (
        <ReceiptModal
          receipt={viewReceipt}
          onClose={() => setViewReceipt(null)}
          closeLabel="Tutup"
        />
      )}
    </div>
  )
}
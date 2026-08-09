import { useEffect, useMemo, useState } from 'react'
import { ActiveOrders } from './components/ActiveOrders'
import { MenuGrid } from './components/MenuGrid'
import { OrderSidebar } from './components/OrderSidebar'
import { PaymentModal } from './components/PaymentModal'
import { ReceiptModal } from './components/ReceiptModal'
import { TopNav } from './components/TopNav'
import { createTransaction, fetchActiveOrders, fetchCategories, fetchProducts, payTransaction } from './services/api'
import type {
  ActiveOrder,
  CartItem,
  Category,
  PaymentMethod,
  Product,
  TransactionReceipt,
} from './types'

const TAX_RATE = 0.1

export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [allCategories, setAllCategories] = useState<Category[]>([{ id: 'all', name: 'All Menu' }])
  const [orders, setOrders] = useState<ActiveOrder[]>([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [search, setSearch] = useState('')

  const [cart, setCart] = useState<CartItem[]>([])
  const [note, setNote] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)

  const [busy, setBusy] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [receipt, setReceipt] = useState<TransactionReceipt | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const [cats] = await Promise.all([fetchCategories()])
      if (!alive) return
      setAllCategories([{ id: 'all', name: 'All Menu' }, ...cats])
      const [prods, ords] = await Promise.all([
        fetchProducts({ search: '', categoryId: 'all' }),
        fetchActiveOrders(),
      ])
      if (!alive) return
      setProducts(prods)
      setOrders(ords)
    })()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true
    fetchProducts({ search, categoryId: selectedCategory }).then((data) => {
      if (alive) setProducts(data)
    })
    return () => {
      alive = false
    }
  }, [search, selectedCategory])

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
    setPaymentOpen(true)
  }

  const handleConfirmPayment = async (method: PaymentMethod, amountReceived: number) => {
    setBusy(true)
    try {
      const idempotencyKey = crypto.randomUUID()
      const tx = await createTransaction({
        items: cart,
        discount,
        idempotencyKey,
      })
      const result = await payTransaction({
        transactionId: tx.id,
        invoiceNumber: tx.invoiceNumber,
        items: cart,
        subtotal,
        discount,
        tax,
        method,
        amountReceived,
      })
      setReceipt(result)
      setPaymentOpen(false)
      clearCart()
    } catch (err) {
      console.error('[pay]', err)
    } finally {
      setBusy(false)
    }
  }

  const handleApplyPromo = () => setPromoApplied(true)

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <TopNav date={new Date()} />

      <main className="flex-1 flex overflow-hidden w-full max-w-[1920px] mx-auto">
        <section className="flex-[7] flex flex-col bg-background p-4 lg:p-6 gap-6 overflow-y-auto hide-scroll min-w-0">
          <ActiveOrders orders={orders} />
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
          onRemoveItem={(productId) => setQty(productId, 0)}
          onClear={clearCart}
          onNoteChange={setNote}
          onApplyPromo={handleApplyPromo}
          onCheckout={handleCheckout}
          busy={busy}
        />
      </main>

      {paymentOpen && (
        <PaymentModal
          cart={cart}
          subtotal={subtotal}
          discount={discount}
          tax={tax}
          total={total}
          busy={busy}
          onConfirm={handleConfirmPayment}
          onClose={() => setPaymentOpen(false)}
        />
      )}

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  )
}
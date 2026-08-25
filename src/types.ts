export type ID = string

export type TransactionStatus = 'PENDING' | 'PAID' | 'VOIDED' | 'REFUNDED'
export type DisplayStatus = 'PENDING' | 'COOKING' | 'READY' | 'DELIVERED'
export type FulfillmentType = 'COURIER' | 'TABLE'
export type PaymentMethod = 'CASH' | 'QRIS' | 'TRANSFER' | 'CARD'

/** Mirrors `Product` + joined `Inventory` in plan.md ERD. Prices are integer rupiah. */
export interface Product {
  id: ID
  sku: string
  categoryId: ID
  category: string
  name: string
  description: string
  price: number
  cost: number
  imageUrl: string
  stock: number
  lowStockThreshold: number
  isActive: boolean
}

export interface Category {
  id: ID
  name: string
}

/** Mirrors `Employee` in plan.md ERD — PIN diverifikasi backend saat buka sesi */
export interface Employee {
  id: ID
  name: string
  role: string
}

/** Mirrors `Transaction` + `TransactionItem` DTO used by POST /transactions */
export interface CartItem {
  productId: ID
  name: string
  unitPrice: number
  qty: number
  imageUrl: string
}

/** Active order card on the order list board */
export interface ActiveOrder {
  id: ID
  invoiceNumber: string
  customer: string
  table: string
  itemCount: number
  status: DisplayStatus
  /** Terisi saat status DELIVERED */
  fulfillment?: FulfillmentType
  createdAt: string
}

/** Response shape of POST /transactions/:id/pay */
export interface TransactionReceipt {
  id: ID
  invoiceNumber: string
  items: CartItem[]
  subtotal: number
  discount: number
  tax: number
  total: number
  customer: string
  table: string
  status: TransactionStatus
  /** Null saat transaksi batal/refund tanpa pembayaran tercatat. */
  method: PaymentMethod | null
  amountReceived: number
  change: number
  paidAt: string
}

/** Response shape POST /shifts/open */
export interface ShiftSummary {
  id: ID
  employeeId: ID
  employeeName: string
  role: string
  openingCash: number
  status: 'OPEN'
  openedAt: string
}

/** Response shape POST /shifts/close */
export interface ShiftCloseSummary {
  id: ID
  employeeId: ID
  employeeName: string
  openingCash: number
  closingCash: number | null
  /** Penjualan tunai selama sesi. */
  cashSales: number
  /** Modal awal + penjualan tunai — uang yang seharusnya ada di laci. */
  expectedCash: number
  countedCash: number | null
  /** Selisih kas fisik vs seharusnya; null jika kas tidak dihitung. */
  difference: number | null
  transactionCount: number
  grossSales: number
  status: 'CLOSED'
  openedAt: string
  closedAt: string
}

/** Response shape POST /transactions/:id/pay dengan method QRIS (Midtrans Snap). */
export interface QrisInitiation {
  status: 'PENDING'
  method: 'QRIS'
  snapToken: string
  redirectUrl: string
  grossAmount: number
}

/** Standard API envelope from plan.md §6 */
export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  meta?: { page: number; per_page: number; total: number }
}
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
  method: PaymentMethod
  amountReceived: number
  change: number
  paidAt: string
}

/** Standard API envelope from plan.md §6 */
export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  meta?: { page: number; per_page: number; total: number }
}
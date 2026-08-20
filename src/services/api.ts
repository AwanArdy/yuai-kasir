import { activeOrders, categories, products } from '../mock/data'
import { randomUUID } from '../utils/random'
import type {
  ActiveOrder,
  ApiResponse,
  CartItem,
  Category,
  PaymentMethod,
  Product,
  TransactionReceipt,
} from '../types'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export class ApiError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

const envelope = <T>(data: T, message = 'OK'): ApiResponse<T> => ({
  success: true,
  message,
  data,
})

/** Equilibrium price with no discount yet */
interface CreateTransactionPayload {
  items: CartItem[]
  customer?: string
  table?: string
  discount: number
  idempotencyKey: string
}

let counter = 0

/**
 * GET /products?search=&categoryId= — POS lookup for checkout
 * `stock` comes from the Inventory join scoped to the outlet.
 */
export async function fetchProducts(params: {
  search?: string
  categoryId?: string
}): Promise<Product[]> {
  await sleep(250)
  const query = params.search?.trim().toLowerCase() ?? ''
  const byCategory = (p: Product) =>
    !params.categoryId || params.categoryId === 'all' || p.categoryId === params.categoryId
  const bySearch = (p: Product) =>
    !query ||
    p.name.toLowerCase().includes(query) ||
    p.category.toLowerCase().includes(query) ||
    p.sku.toLowerCase().includes(query)
  return envelope(products.filter((p) => byCategory(p) && bySearch(p) && p.isActive)).data
}

export async function fetchCategories(): Promise<Category[]> {
  await sleep(80)
  return envelope(categories).data
}

/**
 * GET /transactions (scope outlet) — active kitchen orders for the board.
 */
export async function fetchActiveOrders(): Promise<ActiveOrder[]> {
  await sleep(300)
  return envelope(activeOrders).data
}

/**
 * POST /transactions — reserve stock & set PENDING.
 * Backend is source of truth; UI only sends lines + idempotency key.
 */
export async function createTransaction(
  payload: CreateTransactionPayload,
): Promise<{ id: string; invoiceNumber: string; status: 'PENDING' }> {
  await sleep(400)
  for (const item of payload.items) {
    const product = products.find((p) => p.id === item.productId)
    if (!product || !product.isActive || product.stock < item.qty) {
      throw new ApiError(
        'INSUFFICIENT_STOCK',
        `Stok ${item.name} tidak mencukupi (sisa ${product?.stock ?? 0})`,
      )
    }
  }
  void payload.idempotencyKey
  return {
    id: randomUUID(),
    invoiceNumber: `#DS${String(++counter).padStart(4, '0')}`,
    status: 'PENDING',
  }
}

/**
 * POST /transactions/:id/pay — set PAID, commit stock, compute change.
 * Mock returns the final receipt payload rendered by the client (plan §14.6).
 */
export async function payTransaction(params: {
  transactionId: string
  invoiceNumber: string
  items: CartItem[]
  subtotal: number
  discount: number
  tax: number
  method: PaymentMethod
  amountReceived: number
  customer?: string
  table?: string
}): Promise<TransactionReceipt> {
  await sleep(500)
  for (const item of params.items) {
    const product = products.find((p) => p.id === item.productId)
    if (!product || product.stock < item.qty) {
      throw new ApiError(
        'INSUFFICIENT_STOCK',
        `Stok ${item.name} tidak mencukupi (sisa ${product?.stock ?? 0})`,
      )
    }
  }
  for (const item of params.items) {
    const product = products.find((p) => p.id === item.productId)
    if (product) product.stock -= item.qty
  }
  const total = params.subtotal + params.tax - params.discount
  return {
    id: params.transactionId,
    invoiceNumber: params.invoiceNumber,
    items: params.items,
    subtotal: params.subtotal,
    discount: params.discount,
    tax: params.tax,
    total,
    customer: params.customer ?? 'Walk-in Customer',
    table: params.table ?? 'Table 05',
    status: 'PAID',
    method: params.method,
    amountReceived: params.amountReceived,
    change: Math.max(0, params.amountReceived - total),
    paidAt: new Date().toISOString(),
  }
}
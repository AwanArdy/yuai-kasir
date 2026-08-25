import { categories, employees, products } from '../mock/data'
import { randomUUID } from '../utils/random'
import type {
  ActiveOrder,
  ApiResponse,
  CartItem,
  Category,
  Employee,
  FulfillmentType,
  PaymentMethod,
  Product,
  TransactionReceipt,
  TransactionStatus,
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
 * GET /employees?role=CASHIER — daftar karyawan kasir untuk pilihan buka sesi.
 */
export async function fetchEmployees(): Promise<Employee[]> {
  await sleep(150)
  return envelope(
    employees.map(({ id, name, role }) => ({ id, name, role })),
  ).data
}

/**
 * POST /shifts — buka sesi kasir; backend memverifikasi PIN pribadi karyawan.
 * PIN salah tidak boleh membuka sesi atas nama orang lain.
 */
export async function openSession(payload: {
  employeeId: string
  pin: string
}): Promise<{ employeeName: string }> {
  await sleep(400)
  const employee = employees.find((e) => e.id === payload.employeeId)
  if (!employee) throw new ApiError('EMPLOYEE_NOT_FOUND', 'Karyawan tidak terdaftar')
  if (employee.pin !== payload.pin) {
    throw new ApiError('INVALID_PIN', `PIN salah untuk ${employee.name}`)
  }
  return envelope({ employeeName: employee.name }, `Sesi dibuka untuk ${employee.name}`).data
}

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString()

/**
 * Papan order live (scope outlet) — di-seed dengan data demo
 * dan bertambah setiap kali kasir menyelesaikan pembayaran.
 */
let liveOrders: ActiveOrder[] = [
  {
    id: 'seed-1',
    invoiceNumber: '#DS2412',
    customer: 'Budi Santoso',
    table: 'Table 05',
    itemCount: 3,
    status: 'COOKING',
    createdAt: minutesAgo(12),
  },
  {
    id: 'seed-2',
    invoiceNumber: '#DS2413',
    customer: 'Sari Dewi',
    table: 'Takeaway #84',
    itemCount: 2,
    status: 'PENDING',
    createdAt: minutesAgo(6),
  },
  {
    id: 'seed-3',
    invoiceNumber: '#DS2410',
    customer: 'Andi Pratama',
    table: 'Table 12',
    itemCount: 4,
    status: 'DELIVERED',
    fulfillment: 'TABLE',
    createdAt: minutesAgo(47),
  },
  {
    id: 'seed-4',
    invoiceNumber: '#DS2409',
    customer: 'Rina Melati',
    table: 'Takeaway #81',
    itemCount: 1,
    status: 'DELIVERED',
    fulfillment: 'COURIER',
    createdAt: minutesAgo(63),
  },
]

/**
 * GET /transactions (scope outlet) — papan order aktif untuk kasir.
 */
export async function fetchActiveOrders(): Promise<ActiveOrder[]> {
  await sleep(300)
  return envelope([...liveOrders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))).data
}

const seedItem = (sku: string, qty: number): CartItem => {
  const product = products.find((p) => p.sku === sku) ?? products[0]
  return {
    productId: product.id,
    name: product.name,
    unitPrice: product.price,
    qty,
    imageUrl: product.imageUrl,
  }
}

const buildHistoryReceipt = (
  id: string,
  invoiceNumber: string,
  minutesBack: number,
  method: PaymentMethod,
  lines: [sku: string, qty: number][],
  status: TransactionStatus = 'PAID',
): TransactionReceipt => {
  const items = lines.map(([sku, qty]) => seedItem(sku, qty))
  const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.qty, 0)
  const tax = Math.round(subtotal * 0.1)
  const total = subtotal + tax
  return {
    id,
    invoiceNumber,
    items,
    subtotal,
    discount: 0,
    tax,
    total,
    customer: 'Walk-in Customer',
    table: 'Table 05',
    status,
    method,
    amountReceived: status === 'PAID' ? total : 0,
    change: 0,
    paidAt: minutesAgo(minutesBack),
  }
}

/**
 * Arsip transaksi selesai (PAID/VOIDED/REFUNDED) — di-seed dengan data demo
 * dan bertambah setiap kali kasir menyelesaikan pembayaran.
 */
let transactionHistory: TransactionReceipt[] = [
  buildHistoryReceipt('hist-1', '#DS2407', 26 * 60, 'CASH', [
    ['MN-0001', 1],
    ['DRK-0001', 2],
  ]),
  buildHistoryReceipt('hist-2', '#DS2406', 27 * 60 + 40, 'QRIS', [
    ['SF-0001', 1],
    ['DRK-0003', 1],
  ]),
  buildHistoryReceipt('hist-3', '#DS2405', 28 * 60, 'CARD', [['CHK-0001', 2]], 'VOIDED'),
  buildHistoryReceipt('hist-4', '#DS2404', 50 * 60, 'TRANSFER', [
    ['SPM-0002', 1],
    ['DTS-0001', 2],
  ]),
]

/**
 * GET /transactions?status=PAID — arsip transaksi selesai.
 */
export async function fetchTransactionHistory(): Promise<TransactionReceipt[]> {
  await sleep(250)
  return envelope([...transactionHistory].sort((a, b) => b.paidAt.localeCompare(a.paidAt))).data
}

/**
 * POST /transactions/:id/deliver — tandai pesanan telah diantar,
 * baik diambil ojek online (COURIER) maupun diantar ke meja (TABLE).
 */
export async function markOrderDelivered(
  orderId: string,
  fulfillment: FulfillmentType,
): Promise<ActiveOrder> {
  await sleep(200)
  const order = liveOrders.find((o) => o.id === orderId)
  if (!order) throw new ApiError('NOT_FOUND', 'Order tidak ditemukan')
  order.status = 'DELIVERED'
  order.fulfillment = fulfillment
  return { ...order }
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
  liveOrders.unshift({
    id: randomUUID(),
    invoiceNumber: params.invoiceNumber,
    customer: params.customer ?? 'Walk-in Customer',
    table: params.table ?? 'Table 05',
    itemCount: params.items.reduce((acc, i) => acc + i.qty, 0),
    status: 'COOKING',
    createdAt: new Date().toISOString(),
  })
  const total = params.subtotal + params.tax - params.discount
  const receipt: TransactionReceipt = {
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
  transactionHistory.unshift(receipt)
  return receipt
}
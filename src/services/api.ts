import { randomUUID } from '../utils/random'
import type {
  ActiveOrder,
  CartItem,
  Category,
  Employee,
  FulfillmentType,
  PaymentMethod,
  Product,
  QrisInitiation,
  ShiftCloseSummary,
  ShiftSummary,
  TransactionReceipt,
} from '../types'

/**
 * Base URL API Workers, di-set saat build (Pages → Settings → Variables):
 *   VITE_API_BASE_URL=https://yuai-kasir-api.<subdomain>.workers.dev/api/v1
 */
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8787/api/v1'

export class ApiError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

interface ApiEnvelope<T> {
  success: boolean
  message?: string
  data?: T
  error?: { code: string; message: string }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
    })
  } catch {
    throw new ApiError('NETWORK', 'Tidak dapat terhubung ke server kasir.')
  }

  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null
  if (!res.ok || !json || !json.success) {
    throw new ApiError(
      json?.error?.code ?? 'INTERNAL',
      json?.error?.message ?? 'Terjadi kesalahan pada server kasir.',
    )
  }
  return json.data as T
}

const get = <T>(path: string) => request<T>(path)
const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) })

export interface CreateTransactionPayload {
  items: CartItem[]
  customer?: string
  table?: string
  discount: number
  idempotencyKey: string
}

/**
 * GET /products?search=&categoryId= — lookup menu untuk POS.
 */
export async function fetchProducts(params: {
  search?: string
  categoryId?: string
}): Promise<Product[]> {
  const query = new URLSearchParams()
  if (params.search?.trim()) query.set('search', params.search.trim())
  if (params.categoryId && params.categoryId !== 'all') query.set('categoryId', params.categoryId)
  const qs = query.toString()
  return get<Product[]>(`/products${qs ? `?${qs}` : ''}`)
}

/** GET /categories — daftar kategori menu. */
export const fetchCategories = () => get<Category[]>('/categories')

/** GET /employees — karyawan kasir aktif untuk pilihan buka sesi. */
export const fetchEmployees = () => get<Employee[]>('/employees')

/**
 * POST /shifts/open — buka sesi kasir; PIN pribadi diverifikasi server.
 * PIN salah → ApiError INVALID_PIN (401).
 */
export function openSession(payload: {
  employeeId: string
  pin: string
  openingCash: number
}): Promise<ShiftSummary> {
  return post('/shifts/open', payload)
}

/**
 * POST /shifts/close — tutup sesi; PIN diverifikasi ulang.
 * `countedCash` opsional (uang fisik di laci) untuk hitung selisih kas.
 */
export function closeSession(payload: {
  employeeId: string
  pin: string
  countedCash?: number
}): Promise<ShiftCloseSummary> {
  return post('/shifts/close', payload)
}

/** GET /orders — papan order aktif untuk kasir. */
export const fetchActiveOrders = () => get<ActiveOrder[]>('/orders')

/**
 * POST /orders/:id/deliver — tandai pesanan telah diantar
 * (diambil ojek online COURIER atau diantar ke meja TABLE).
 */
export function markOrderDelivered(orderId: string, fulfillment: FulfillmentType) {
  return post<ActiveOrder>(`/orders/${orderId}/deliver`, { fulfillment })
}

/** GET /transactions?status= — arsip transaksi selesai (PAID/VOIDED/REFUNDED). */
export const fetchTransactionHistory = () => get<TransactionReceipt[]>('/transactions?status=all')

/**
 * POST /transactions — reserve stock & set PENDING.
 * Backend source of truth: total & stok dihitung ulang server.
 */
export function createTransaction(
  payload: CreateTransactionPayload,
): Promise<{ id: string; invoiceNumber: string; status: 'PENDING' }> {
  return post('/transactions', {
    items: payload.items.map(({ productId, qty }) => ({ productId, qty })),
    discount: payload.discount,
    customer: payload.customer,
    table: payload.table,
    idempotencyKey: payload.idempotencyKey,
  })
}

export type PaymentResult = TransactionReceipt | QrisInitiation

/**
 * POST /transactions/:id/pay — CASH/TRANSFER/CARD langsung mengembalikan struk PAID;
 * QRIS membuat tagihan Midtrans Snap yang harus dipoll lewat pollPaymentStatus.
 */
export async function payTransaction(params: {
  transactionId: string
  method: PaymentMethod
  amountReceived: number
}): Promise<PaymentResult> {
  const result = await post<PaymentResult>(`/transactions/${params.transactionId}/pay`, {
    method: params.method,
    amountReceived: params.amountReceived,
  })
  if ('snapToken' in result) return result
  if (result.status !== 'PAID') {
    throw new ApiError('PAYMENT_NOT_SETTLED', 'Pembayaran belum selesai.')
  }
  return result
}

/** GET /transactions/:id/payment-status — polling status QRIS + struk saat lunas. */
export function getPaymentStatus(transactionId: string): Promise<{
  status: 'PENDING' | 'PAID' | 'VOIDED' | 'REFUNDED' | 'FAILED'
  receipt?: TransactionReceipt
}> {
  return get(`/transactions/${transactionId}/payment-status`)
}

/**
 * Polling status pembayaran QRIS hingga lunas/gagal/timeout.
 */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function pollPaymentStatus(
  transactionId: string,
  opts?: { intervalMs?: number; timeoutMs?: number },
): Promise<TransactionReceipt> {
  const interval = opts?.intervalMs ?? 3000
  const deadline = Date.now() + (opts?.timeoutMs ?? 5 * 60_000)

  while (Date.now() < deadline) {
    await sleep(interval)
    const view = await getPaymentStatus(transactionId)
    if (view.status === 'PAID' && view.receipt) return view.receipt
    if (view.status !== 'PENDING') {
      throw new ApiError('PAYMENT_FAILED', `Pembayaran berakhir dengan status ${view.status}.`)
    }
  }
  throw new ApiError('PAYMENT_TIMEOUT', 'Waktu tunggu pembayaran QRIS habis.')
}

/** Util untuk idempotency key checkout — dipakai App sebelum memanggil createTransaction. */
export const newIdempotencyKey = () => randomUUID()

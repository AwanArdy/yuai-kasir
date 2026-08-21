import { useMemo, useState } from 'react'
import type { ActiveOrder, FulfillmentType } from '../types'
import { formatTime } from '../utils/format'
import { Icon } from './Icon'
import { StatusChip } from './StatusChip'

type FilterTab = 'all' | 'processing' | 'delivered'

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'processing', label: 'Sedang Diproses' },
  { id: 'delivered', label: 'Telah Diantar' },
]

function OrderCard({
  order,
  onMarkDelivered,
}: {
  order: ActiveOrder
  onMarkDelivered: (fulfillment: FulfillmentType) => void
}) {
  const processing = order.status !== 'DELIVERED'
  return (
    <div className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-2 shadow-card">
      <div className="flex justify-between items-center gap-2">
        <span className="text-sm font-semibold text-on-surface-variant">{order.invoiceNumber}</span>
        <StatusChip status={order.status} />
      </div>
      <div>
        <p className="text-sm font-semibold text-on-surface">{order.customer}</p>
        <p className="text-sm text-on-surface-variant">
          {order.itemCount} Items · {order.table}
        </p>
      </div>
      <div className="mt-auto pt-1 flex items-end justify-between gap-2 min-h-[28px]">
        <span className="text-xs text-on-surface-variant flex-none">{formatTime(order.createdAt)}</span>
        {processing ? (
          <div className="flex gap-1.5">
            <button
              onClick={() => onMarkDelivered('COURIER')}
              title="Tandai diambil ojek online"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors"
            >
              <Icon name="delivery_dining" className="text-[14px]" />
              Ojek Online
            </button>
            <button
              onClick={() => onMarkDelivered('TABLE')}
              title="Tandai diantar ke meja"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors"
            >
              <Icon name="table_restaurant" className="text-[14px]" />
              Ke Meja
            </button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-semantic-info-text justify-end flex-wrap">
            <Icon
              name={order.fulfillment === 'COURIER' ? 'delivery_dining' : 'table_restaurant'}
              className="text-[14px]"
            />
            {order.fulfillment === 'COURIER' ? 'Diambil ojek online' : 'Diantar ke meja'}
          </span>
        )}
      </div>
    </div>
  )
}

interface OrderListPageProps {
  orders: ActiveOrder[]
  onMarkDelivered: (orderId: string, fulfillment: FulfillmentType) => void
}

export function OrderListPage({ orders, onMarkDelivered }: OrderListPageProps) {
  const [tab, setTab] = useState<FilterTab>('all')

  const filtered = useMemo(() => {
    if (tab === 'processing') return orders.filter((o) => o.status !== 'DELIVERED')
    if (tab === 'delivered') return orders.filter((o) => o.status === 'DELIVERED')
    return orders
  }, [orders, tab])

  return (
    <section className="flex-1 flex flex-col bg-background p-4 lg:p-6 gap-5 overflow-hidden min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-on-surface">Order List</h2>
        <div className="flex gap-2 overflow-x-auto hide-scroll">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-transparent text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 overflow-y-auto hide-scroll pr-0.5 gap-4 min-h-0 content-start">
        {filtered.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onMarkDelivered={(f) => onMarkDelivered(order.id, f)}
          />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-16 text-center text-on-surface-variant">
            <Icon name="receipt_long" className="text-[32px] mx-auto mb-2" />
            <p className="text-sm">Belum ada pesanan pada kategori ini</p>
          </div>
        )}
      </div>
    </section>
  )
}
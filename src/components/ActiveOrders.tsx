import type { ActiveOrder } from '../types'
import { formatTime } from '../utils/format'
import { Icon } from './Icon'
import { StatusChip } from './StatusChip'

function OrderCard({ order }: { order: ActiveOrder }) {
  return (
    <div className="flex-none w-64 bg-surface border border-outline-variant rounded-lg p-4 flex flex-col gap-2 shrink-0 shadow-card">
      <div className="flex justify-between items-center gap-2">
        <span className="text-sm font-semibold text-on-surface-variant">{order.invoiceNumber}</span>
        <StatusChip status={order.status} />
      </div>
      <div className="mt-0.5">
        <p className="text-sm font-semibold text-on-surface">{order.customer}</p>
        <p className="text-sm text-on-surface-variant">
          {order.itemCount} Items · {order.table}
        </p>
      </div>
      <div className="mt-auto pt-1">
        <p className="text-xs text-on-surface-variant">{formatTime(order.createdAt)}</p>
      </div>
    </div>
  )
}

export function ActiveOrders({ orders }: { orders: ActiveOrder[] }) {
  return (
    <section className="flex flex-col gap-3 flex-none">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-on-surface">Order List</h2>
        <span className="text-xs text-on-surface-variant">{orders.length} active</span>
      </div>
      <div className="flex gap-4 overflow-x-auto hide-scroll pb-1">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
        <div className="flex-none flex items-center px-2">
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="text-primary-strong text-sm font-semibold hover:underline flex items-center gap-1"
          >
            View More
            <Icon name="arrow_forward" className="text-[18px]" />
          </a>
        </div>
      </div>
    </section>
  )
}
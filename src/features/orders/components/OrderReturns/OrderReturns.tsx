import { formatCurrency } from '@/utils/formatCurrency';
import type { OrderDetail } from '@/types/order.types';
import { RETURN_STATUS, formatDateTime } from '../../orderLabels';

/** The return requests of an order with where each one stands. */
export default function OrderReturns({ order }: { order: OrderDetail }) {
  if (order.returns.length === 0) return null;
  const titles = new Map(order.items.map((item) => [item.id, item.productTitle]));
  return (
    <section className="rounded-lg bg-white p-4 ring-1 ring-charcoal/10 sm:p-5">
      <h2 className="mb-3 font-semibold">Returns</h2>
      <ul className="space-y-4">
        {order.returns.map((ret) => (
          <li key={ret.id} className="text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${RETURN_STATUS[ret.status].badge}`}>
                {RETURN_STATUS[ret.status].label}
              </span>
              <span className="text-xs text-charcoal/60">Requested {formatDateTime(ret.requestedAt)}</span>
            </div>
            <ul className="mt-2 space-y-0.5 text-charcoal/80">
              {ret.items.map((line) => (
                <li key={line.orderItemId}>
                  {line.quantity} × {titles.get(line.orderItemId) ?? 'Book'}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-charcoal/60">
              Reason: {ret.reason}
              {ret.note && <span> · “{ret.note}”</span>}
            </p>
            <p className="mt-1 flex justify-between font-semibold">
              <span>{ret.status === 'REFUNDED' ? 'Refunded' : 'Refund'}</span>
              <span className="text-accent">{formatCurrency(ret.amount)}</span>
            </p>
            {ret.resolvedAt && <p className="text-xs text-charcoal/50">Updated {formatDateTime(ret.resolvedAt)}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

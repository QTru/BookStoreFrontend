import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import BookCover from '@/components/common/BookCover/BookCover';
import { formatCurrency } from '@/utils/formatCurrency';
import type { OrderSummary } from '@/types/order.types';
import { formatDate } from '../../orderLabels';
import CancelUnpaidOrderButton from '@/features/checkout/components/CancelUnpaidOrderButton/CancelUnpaidOrderButton';
import OrderStatusBadge from '../OrderStatusBadge/OrderStatusBadge';
import DeliveryProgress from '../DeliveryProgress/DeliveryProgress';

/** One order in the history list: code, date, status, thumbnails, total and delivery progress. */
export default function OrderCard({ order }: { order: OrderSummary }) {
  const more = order.itemCount - order.previews.length;
  const books = order.totalQuantity === 1 ? '1 book' : `${order.totalQuantity} books`;
  return (
    <li className="rounded-lg bg-white ring-1 ring-charcoal/10 transition-shadow hover:shadow-md">
      <Link to={`/account/orders/${order.orderCode}`} className="block p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-semibold">{order.orderCode}</p>
            <p className="text-xs text-charcoal/60">Placed {formatDate(order.createdAt)}</p>
          </div>
          <OrderStatusBadge status={order.status} itemCount={order.itemCount} deliveredCount={order.deliveredCount} />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <ul className="flex shrink-0 gap-2" aria-label="Books in this order">
            {order.previews.map((item, i) => (
              <li key={i} className="w-11 sm:w-12">
                <BookCover src={item.coverImageUrl} title={item.title} iconSize={16} className="rounded" />
              </li>
            ))}
            {more > 0 && (
              <li className="flex w-11 items-center justify-center rounded bg-charcoal/5 text-xs font-semibold text-charcoal/60 sm:w-12">
                +{more}
              </li>
            )}
          </ul>
          <p className="line-clamp-2 min-w-0 flex-1 text-sm text-charcoal/70">
            {order.previews.map((p) => p.title).join(' · ')}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-charcoal/10 pt-3">
          <div className="w-full max-w-60 sm:w-60">
            <DeliveryProgress status={order.status} itemCount={order.itemCount} deliveredCount={order.deliveredCount} />
          </div>
          <div className="ml-auto flex items-center gap-3 text-right">
            <div>
              <p className="text-xs text-charcoal/60">{books}</p>
              <p className="font-bold text-accent">{formatCurrency(order.total)}</p>
            </div>
            <ChevronRight size={18} className="text-charcoal/40" aria-hidden="true" />
          </div>
        </div>
      </Link>
      {order.canCancel && (
        <div className="flex justify-end border-t border-charcoal/10 px-4 py-2.5 sm:px-5">
          <CancelUnpaidOrderButton code={order.orderCode} variant="compact" />
        </div>
      )}
    </li>
  );
}

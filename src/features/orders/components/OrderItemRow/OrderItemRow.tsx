import { Link } from 'react-router-dom';
import BookCover from '@/components/common/BookCover/BookCover';
import { FORMAT_LABELS } from '@/features/catalogue/catalogueLabels';
import { formatCurrency } from '@/utils/formatCurrency';
import type { OrderLine } from '@/types/order.types';
import { DELIVERY_STATE, formatDate } from '../../orderLabels';

/** One order line: cover, title (links to the book), format, quantity × price and its delivery state. */
export default function OrderItemRow({ item }: { item: OrderLine }) {
  const state = DELIVERY_STATE[item.deliveryState];
  return (
    <li className="flex gap-3 py-3">
      <Link to={`/books/${item.slug}`} className="w-14 shrink-0">
        <BookCover src={item.coverImageUrl} title={item.productTitle} iconSize={18} className="rounded" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link to={`/books/${item.slug}`} className="line-clamp-2 font-semibold hover:text-accent">
          {item.productTitle}
        </Link>
        <p className="text-xs text-charcoal/60">
          {FORMAT_LABELS[item.formatType]} · {item.quantity} × {formatCurrency(item.unitPrice)}
        </p>
        <p className={`mt-1 text-xs font-semibold ${state.tone}`}>
          {state.label}
          {item.deliveredAt && <span className="font-normal text-charcoal/60"> · {formatDate(item.deliveredAt)}</span>}
        </p>
      </div>
      <p className="shrink-0 text-sm font-semibold">{formatCurrency(item.amount)}</p>
    </li>
  );
}

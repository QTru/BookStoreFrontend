import type { OrderStatus } from '@/types/order.types';
import { ORDER_STATUS } from '../../orderLabels';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  itemCount: number;
  deliveredCount: number;
}

/** Order status pill, plus "Partially delivered" while some packages of a shipping order have arrived. */
export default function OrderStatusBadge({ status, itemCount, deliveredCount }: OrderStatusBadgeProps) {
  const { label, badge } = ORDER_STATUS[status];
  const partial = status === 'SHIPPING' && deliveredCount > 0 && deliveredCount < itemCount;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge}`}>{label}</span>
      {partial && (
        <span className="rounded-full bg-forest/10 px-2.5 py-0.5 text-xs font-semibold text-forest">
          Partially delivered
        </span>
      )}
    </span>
  );
}

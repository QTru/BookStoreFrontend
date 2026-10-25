import type { OrderStatus } from '@/types/order.types';

interface DeliveryProgressProps {
  status: OrderStatus;
  itemCount: number;
  deliveredCount: number;
}

/**
 * "Delivered 2/3 items" with one bar segment per order line. Lines of one order can arrive in
 * separate packages, so the order is only completed once every segment is filled.
 */
export default function DeliveryProgress({ status, itemCount, deliveredCount }: DeliveryProgressProps) {
  if (status === 'CANCELLED' || itemCount === 0) return null;
  const all = deliveredCount === itemCount;
  const noun = itemCount === 1 ? 'item' : 'items';
  return (
    <div className="min-w-0">
      <p className="text-xs text-charcoal/70">
        {all ? (
          <span className="font-semibold text-forest">
            {itemCount === 1 ? 'Item delivered' : `All ${itemCount} items delivered`}
          </span>
        ) : (
          <>
            Delivered{' '}
            <span className="font-semibold text-charcoal">
              {deliveredCount}/{itemCount}
            </span>{' '}
            {noun}
          </>
        )}
      </p>
      <div
        className="mt-1 flex gap-1"
        role="progressbar"
        aria-label="Items delivered"
        aria-valuemin={0}
        aria-valuemax={itemCount}
        aria-valuenow={deliveredCount}
      >
        {Array.from({ length: itemCount }, (_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i < deliveredCount ? 'bg-forest' : 'bg-charcoal/10'}`}
          />
        ))}
      </div>
    </div>
  );
}

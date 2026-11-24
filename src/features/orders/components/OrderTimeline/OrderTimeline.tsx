import { Check, X } from 'lucide-react';
import type { OrderDetail } from '@/types/order.types';
import { formatDateTime } from '../../orderLabels';

interface Step {
  label: string;
  at: string | null;
  done: boolean;
  note?: string;
}

const RANK = { PENDING: 0, CONFIRMED: 1, PROCESSING: 1, SHIPPING: 2, COMPLETED: 3, CANCELLED: -1 };

/** Placed → Confirmed → Shipped → Completed (or Placed → Cancelled), filled up to where the order is. */
export default function OrderTimeline({ order }: { order: OrderDetail }) {
  const rank = RANK[order.status];
  const partial = order.deliveredCount > 0 && order.deliveredCount < order.itemCount;
  const steps: Step[] =
    order.status === 'CANCELLED'
      ? [
          { label: 'Placed', at: order.createdAt, done: true },
          ...(order.confirmedAt ? [{ label: 'Confirmed', at: order.confirmedAt, done: true }] : []),
          { label: 'Cancelled', at: order.cancelledAt, done: true, note: order.cancelReason ?? undefined },
        ]
      : [
          { label: 'Placed', at: order.createdAt, done: true },
          { label: 'Confirmed', at: order.confirmedAt, done: rank >= 1 },
          { label: 'Shipped', at: order.shippedAt, done: rank >= 2 },
          {
            label: 'Completed',
            at: order.completedAt,
            done: rank >= 3,
            note: partial ? `${order.deliveredCount} of ${order.itemCount} items delivered so far` : undefined,
          },
        ];
  // Digital-only orders have nothing to ship.
  const shown = order.shippingAddress ? steps : steps.filter((s) => s.label !== 'Shipped');

  return (
    <ol className="rounded-lg bg-white p-4 ring-1 ring-charcoal/10 sm:p-5">
      {shown.map((step, i) => {
        const cancelled = step.label === 'Cancelled';
        const last = i === shown.length - 1;
        return (
          <li key={step.label} className="relative flex gap-3 pb-5 last:pb-0">
            {!last && (
              <span
                className={`absolute left-[11px] top-6 h-[calc(100%-1.5rem)] w-0.5 ${shown[i + 1]!.done ? 'bg-forest' : 'bg-charcoal/15'}`}
                aria-hidden="true"
              />
            )}
            <span
              className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                cancelled
                  ? 'bg-charcoal/70 text-white'
                  : step.done
                    ? 'bg-forest text-paper'
                    : 'bg-white ring-2 ring-charcoal/15'
              }`}
            >
              {cancelled ? <X size={14} /> : step.done && <Check size={14} />}
            </span>
            <div className="min-w-0">
              <p className={`text-sm font-semibold ${step.done ? '' : 'text-charcoal/50'}`}>{step.label}</p>
              {step.at && <p className="text-xs text-charcoal/60">{formatDateTime(step.at)}</p>}
              {step.note && <p className="text-xs text-charcoal/70">{step.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

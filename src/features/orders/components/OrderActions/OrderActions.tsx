import { RotateCcw, XCircle } from 'lucide-react';
import type { OrderStatus } from '@/types/order.types';

/**
 * Placeholder: cancelling (before the order is processed) and returns (after completion) are
 * not available yet, so the buttons are shown disabled.
 */
export default function OrderActions({ status }: { status: OrderStatus }) {
  const canCancel = status === 'PENDING' || status === 'CONFIRMED';
  const canReturn = status === 'COMPLETED';
  if (!canCancel && !canReturn) return null;
  return (
    <div className="space-y-2">
      {canCancel && (
        <button
          type="button"
          disabled
          aria-describedby="order-actions-soon"
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-md border border-charcoal/20 px-4 py-2.5 text-sm font-semibold text-charcoal/50"
        >
          <XCircle size={16} /> Cancel order
        </button>
      )}
      {canReturn && (
        <button
          type="button"
          disabled
          aria-describedby="order-actions-soon"
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-md border border-charcoal/20 px-4 py-2.5 text-sm font-semibold text-charcoal/50"
        >
          <RotateCcw size={16} /> Request a return
        </button>
      )}
      <p id="order-actions-soon" className="text-center text-xs text-charcoal/50">
        Coming soon
      </p>
    </div>
  );
}

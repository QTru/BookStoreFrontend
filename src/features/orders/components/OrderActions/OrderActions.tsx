import { Link } from 'react-router-dom';
import { Clock, CreditCard, RotateCcw, XCircle } from 'lucide-react';
import CancelUnpaidOrderButton from '@/features/checkout/components/CancelUnpaidOrderButton/CancelUnpaidOrderButton';
import { formatClock, formatRemaining, usePaymentCountdown } from '@/features/checkout/hooks/usePaymentCountdown';
import type { OrderStatus } from '@/types/order.types';

interface OrderActionsProps {
  code: string;
  status: OrderStatus;
  /** Paid online and not paid yet: when it is cancelled automatically; null otherwise. */
  paymentDueAt: string | null;
}

/**
 * An unpaid online order: "Pay now" (before its deadline) and "Cancel order". Cancelling other
 * orders (before they are processed) and returns (after completion) are not available yet, so
 * those buttons are shown disabled.
 */
export default function OrderActions({ code, status, paymentDueAt }: OrderActionsProps) {
  const remaining = usePaymentCountdown(paymentDueAt);
  const awaitingPayment = paymentDueAt !== null && remaining !== null;
  const canCancelLater = !awaitingPayment && (status === 'PENDING' || status === 'CONFIRMED');
  const canReturn = status === 'COMPLETED';
  if (!awaitingPayment && !canCancelLater && !canReturn) return null;

  return (
    <div className="space-y-2">
      {awaitingPayment &&
        (remaining > 0 ? (
          <>
            <Link
              to={`/checkout/pay/${code}`}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              <CreditCard size={16} /> Pay now
            </Link>
            <p className="flex items-center justify-center gap-1.5 text-xs text-charcoal/60">
              <Clock size={12} /> Pay by {formatClock(paymentDueAt)} ({formatRemaining(remaining)} left), or the order
              is cancelled.
            </p>
            <CancelUnpaidOrderButton code={code} />
          </>
        ) : (
          <p className="rounded-md bg-red-50 p-3 text-center text-xs text-red-700">
            The time to pay has run out: this order is being cancelled.
          </p>
        ))}
      {canCancelLater && (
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
      {(canCancelLater || canReturn) && (
        <p id="order-actions-soon" className="text-center text-xs text-charcoal/50">
          Cancelling and returns are coming soon
        </p>
      )}
    </div>
  );
}

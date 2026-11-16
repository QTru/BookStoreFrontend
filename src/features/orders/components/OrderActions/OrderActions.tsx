import { Link } from 'react-router-dom';
import { Clock, CreditCard } from 'lucide-react';
import CancelUnpaidOrderButton from '@/features/checkout/components/CancelUnpaidOrderButton/CancelUnpaidOrderButton';
import { formatClock, formatRemaining, usePaymentCountdown } from '@/features/checkout/hooks/usePaymentCountdown';
import type { OrderDetail, OrderStatus } from '@/types/order.types';
import ReturnOrderButton from '../ReturnOrderButton/ReturnOrderButton';

interface OrderActionsProps {
  code: string;
  status: OrderStatus;
  /** Paid online and not paid yet: when it is cancelled automatically; null otherwise. */
  paymentDueAt: string | null;
  /** Not shipped and nothing paid: the customer may cancel it. */
  canCancel: boolean;
  /** The whole order: the return dialog lists its lines. */
  order: OrderDetail;
}

/**
 * An unpaid online order: "Pay now" (before its deadline). "Cancel order" while the order is not shipped
 * and not paid; a paid order that is not shipped yet is cancelled through the shop. Returns (after
 * completion): "Request a return" while some copies can still be returned.
 */
export default function OrderActions({ code, status, paymentDueAt, canCancel, order }: OrderActionsProps) {
  const remaining = usePaymentCountdown(paymentDueAt);
  const awaitingPayment = paymentDueAt !== null && remaining !== null;
  const cancelOnly = canCancel && !awaitingPayment;
  const paidBeforeShipping = !canCancel && (status === 'PENDING' || status === 'CONFIRMED');
  const canReturn = status === 'COMPLETED' && order.canReturn;
  if (!awaitingPayment && !cancelOnly && !paidBeforeShipping && !canReturn) return null;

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
            {canCancel && <CancelUnpaidOrderButton code={code} />}
          </>
        ) : (
          <p className="rounded-md bg-red-50 p-3 text-center text-xs text-red-700">
            The time to pay has run out: this order is being cancelled.
          </p>
        ))}
      {cancelOnly && <CancelUnpaidOrderButton code={code} />}
      {paidBeforeShipping && (
        <p className="rounded-md bg-charcoal/5 p-3 text-center text-xs text-charcoal/70">
          This order is already paid. To cancel it and get a refund, please contact the shop.
        </p>
      )}
      {canReturn && <ReturnOrderButton order={order} />}
    </div>
  );
}

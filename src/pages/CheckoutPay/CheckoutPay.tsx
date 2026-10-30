import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Clock,
  CreditCard,
  FlaskConical,
  Landmark,
  Loader2,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { selectUser } from '@/features/auth/authSlice';
import { formatCurrency } from '@/utils/formatCurrency';
import { toQueryError, type QueryError } from '@/services/axiosBaseQuery';
import { useGetMyOrderQuery } from '@/features/orders/services/orderApi';
import { PAYMENT_METHOD } from '@/features/orders/orderLabels';
import { useSimulatePaymentMutation } from '@/features/checkout/services/checkoutApi';
import { formatClock, formatRemaining, usePaymentCountdown } from '@/features/checkout/hooks/usePaymentCountdown';
import CancelUnpaidOrderButton from '@/features/checkout/components/CancelUnpaidOrderButton/CancelUnpaidOrderButton';
import type { PaymentMethod } from '@/types/order.types';
import type { PaymentOutcome } from '@/types/checkout.types';

const ICONS: Partial<Record<PaymentMethod, typeof CreditCard>> = {
  BANK_TRANSFER: Landmark,
  E_WALLET: Wallet,
  CARD: CreditCard,
};

/**
 * Demo payment page for an order paid online (behind ProtectedRoute): stands in for the payment
 * provider's page. Paying adds the e-books to the library; a failure leaves the order waiting for
 * payment, to try again here or later from the order page, until the payment deadline: then the
 * order is cancelled automatically. The customer can also cancel it here.
 */
export default function CheckoutPay() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser)!;
  const { data: order, isLoading, error } = useGetMyOrderQuery({ accountId: user.id, code });
  const remaining = usePaymentCountdown(order?.paymentDueAt);
  const expired = remaining === 0;
  const [simulate, { isLoading: paying, originalArgs }] = useSimulatePaymentMutation();
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Pay order ${code} · BookStore`;
  }, [code]);

  const pay = async (outcome: PaymentOutcome) => {
    setFailure(null);
    try {
      const result = await simulate({ code, outcome }).unwrap();
      if (result.payment?.status === 'PAID') {
        navigate(`/account/orders/${code}?status=paid`, { replace: true });
      } else if (result.status === 'CANCELLED') {
        dispatch(showToast({ tone: 'warning', message: `The time to pay order ${code} ran out: it was cancelled.` }));
        navigate(`/account/orders/${code}`, { replace: true });
      } else {
        setFailure('The payment did not go through. No money was taken: try again, or pay later from your order.');
      }
    } catch (caught) {
      setFailure((toQueryError(caught as QueryError) ?? { message: 'Something went wrong' }).message);
    }
  };

  if (isLoading) {
    return <div className="mx-auto mt-6 h-96 max-w-md animate-pulse rounded-lg bg-charcoal/10" />;
  }
  if (error || !order) {
    return (
      <div className="mx-auto mt-6 flex max-w-md flex-col items-center gap-3 rounded-lg bg-white px-4 py-12 text-center ring-1 ring-charcoal/10">
        <AlertCircle size={40} className="text-accent/60" />
        <p className="font-semibold">{error && 'message' in error ? error.message : 'Order not found'}</p>
        <Link to="/account/orders" className="text-sm font-semibold underline">
          My orders
        </Link>
      </div>
    );
  }

  const payment = order.payment;
  // Nothing to pay here: already paid, paid on delivery, or cancelled.
  if (!payment || payment.status === 'PAID' || payment.method === 'COD' || order.status === 'CANCELLED') {
    return <Navigate to={`/account/orders/${code}`} replace />;
  }

  const Icon = ICONS[payment.method] ?? CreditCard;
  const busy = (outcome: PaymentOutcome) => paying && originalArgs?.outcome === outcome;
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-3 flex items-center justify-center gap-2 rounded-md bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-800">
        <FlaskConical size={14} /> Demo payment page: no real payment is made
      </div>
      <section className="overflow-hidden rounded-lg bg-white ring-1 ring-charcoal/10">
        <header className="flex items-center gap-3 bg-forest px-5 py-4 text-white">
          <Icon size={24} aria-hidden="true" />
          <div>
            <h1 className="font-semibold">BookStore Pay</h1>
            <p className="text-xs text-white/70">{PAYMENT_METHOD[payment.method]} · simulated</p>
          </div>
        </header>
        <dl className="space-y-2 px-5 py-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-charcoal/60">Order</dt>
            <dd className="font-semibold">{order.orderCode}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-charcoal/60">Items</dt>
            <dd>{order.totalQuantity}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-charcoal/10 pt-3">
            <dt className="font-semibold">Amount</dt>
            <dd className="text-2xl font-bold text-accent">{formatCurrency(order.total)}</dd>
          </div>
          {order.paymentDueAt && remaining !== null && (
            <div
              className={`flex items-center justify-between gap-3 rounded-md px-3 py-2 ${
                remaining < 5 * 60_000 ? 'bg-red-50 text-red-700' : 'bg-forest/5 text-forest'
              }`}
            >
              <dt className="flex items-center gap-1.5">
                <Clock size={14} /> Pay by {formatClock(order.paymentDueAt)}
              </dt>
              <dd className="font-semibold tabular-nums" aria-live="off">
                {expired ? 'Time is up' : `${formatRemaining(remaining)} left`}
              </dd>
            </div>
          )}
        </dl>

        <div className="space-y-2 px-5 pb-5">
          {expired && (
            <p role="alert" className="flex items-start gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              The time to pay has run out, so this order is being cancelled and the books released.
            </p>
          )}
          {!expired && (failure || payment.status === 'FAILED') && (
            <p role="alert" className="flex items-start gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {failure ?? 'The last payment attempt failed. You can try again.'}
            </p>
          )}
          <button
            type="button"
            onClick={() => void pay('SUCCESS')}
            disabled={paying || expired}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-accent py-3 font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {busy('SUCCESS') ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
            Pay {formatCurrency(order.total)}
          </button>
          <button
            type="button"
            onClick={() => void pay('FAILURE')}
            disabled={paying || expired}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-charcoal/20 py-2.5 text-sm font-semibold text-charcoal/70 hover:bg-charcoal/5 disabled:opacity-60"
          >
            {busy('FAILURE') ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />}
            Simulate a failed payment
          </button>
          {!expired && (
            <CancelUnpaidOrderButton
              code={code}
              onCancelled={() => navigate(`/account/orders/${code}`, { replace: true })}
            />
          )}
          <Link
            to={`/account/orders/${code}`}
            className="block pt-1 text-center text-sm text-charcoal/60 hover:text-accent"
          >
            {expired ? 'View order' : 'Pay later'}
          </Link>
        </div>
      </section>
      {!expired && (
        <p className="mt-3 text-center text-xs text-charcoal/50">
          {order.shippingAddress
            ? 'Your order is saved and the books are held for you until then. E-books in it unlock once it is paid.'
            : 'Your order is saved until then. The e-books unlock in your library once it is paid.'}
        </p>
      )}
    </div>
  );
}

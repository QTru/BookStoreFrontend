import { useState } from 'react';
import { Loader2, XCircle } from 'lucide-react';
import Modal from '@/components/common/Modal/Modal';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { toQueryError, type QueryError } from '@/services/axiosBaseQuery';
import type { CancelReason } from '@/types/order.types';
import { useCancelOrderMutation } from '../../services/checkoutApi';

const REASONS: { value: CancelReason; label: string }[] = [
  { value: 'CHANGED_MIND', label: 'I changed my mind' },
  { value: 'SLOW_DELIVERY', label: 'Delivery is taking too long' },
  { value: 'OTHER', label: 'Another reason' },
];

interface CancelUnpaidOrderButtonProps {
  code: string;
  /** Called once the order is cancelled (e.g. to leave the payment page). */
  onCancelled?: () => void;
  /** "compact" is the small button on an order card in the list. */
  variant?: 'full' | 'compact';
  className?: string;
}

/**
 * "Cancel order" for an order that is not shipped and not paid: asks why, confirms, then cancels. The
 * shop gives the books and the voucher back at once; a paid order has to go through the shop instead.
 */
export default function CancelUnpaidOrderButton({
  code,
  onCancelled,
  variant = 'full',
  className = '',
}: CancelUnpaidOrderButtonProps) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<CancelReason>('CHANGED_MIND');
  const [cancel, { isLoading }] = useCancelOrderMutation();

  const confirm = async () => {
    try {
      await cancel({ code, reason }).unwrap();
      setOpen(false);
      dispatch(showToast({ message: `Order ${code} was cancelled.` }));
      onCancelled?.();
    } catch (caught) {
      setOpen(false);
      const failure = toQueryError(caught as QueryError);
      dispatch(showToast({ tone: 'warning', message: failure?.message ?? 'Something went wrong' }));
    }
  };

  const size = variant === 'compact' ? 'px-3 py-1.5 text-xs' : 'w-full px-4 py-2.5 text-sm';
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex items-center justify-center gap-2 rounded-md border border-charcoal/20 font-semibold text-charcoal/70 hover:border-red-300 hover:bg-red-50 hover:text-red-700 ${size} ${className}`}
      >
        <XCircle size={variant === 'compact' ? 14 : 16} /> Cancel order
      </button>
      <Modal
        open={open}
        title="Cancel this order?"
        description={`Order ${code} will be cancelled right away. The books held for you are released and the voucher, if any, is given back. This cannot be undone.`}
        onClose={() => setOpen(false)}
        size="max-w-sm"
      >
        <fieldset className="mb-4 space-y-2">
          <legend className="mb-1 text-sm font-semibold">Why are you cancelling?</legend>
          {REASONS.map((item) => (
            <label key={item.value} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name={`cancel-reason-${code}`}
                value={item.value}
                checked={reason === item.value}
                onChange={() => setReason(item.value)}
                className="accent-accent"
              />
              {item.label}
            </label>
          ))}
        </fieldset>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md px-4 py-2.5 text-sm font-semibold text-charcoal/70 hover:bg-charcoal/5"
          >
            Keep order
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {isLoading && <Loader2 size={16} className="animate-spin" />}
            Cancel order
          </button>
        </div>
      </Modal>
    </>
  );
}

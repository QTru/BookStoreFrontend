import { useState } from 'react';
import { Loader2, XCircle } from 'lucide-react';
import Modal from '@/components/common/Modal/Modal';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { toQueryError, type QueryError } from '@/services/axiosBaseQuery';
import { useCancelUnpaidOrderMutation } from '../../services/checkoutApi';

interface CancelUnpaidOrderButtonProps {
  code: string;
  /** Called once the order is cancelled (e.g. to leave the payment page). */
  onCancelled?: () => void;
  className?: string;
}

/** "Cancel order" for an order paid online and not paid yet, after a confirmation. */
export default function CancelUnpaidOrderButton({ code, onCancelled, className = '' }: CancelUnpaidOrderButtonProps) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [cancel, { isLoading }] = useCancelUnpaidOrderMutation();

  const confirm = async () => {
    try {
      await cancel(code).unwrap();
      setOpen(false);
      dispatch(showToast({ message: `Order ${code} was cancelled.` }));
      onCancelled?.();
    } catch (caught) {
      setOpen(false);
      const failure = toQueryError(caught as QueryError);
      dispatch(showToast({ tone: 'warning', message: failure?.message ?? 'Something went wrong' }));
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex w-full items-center justify-center gap-2 rounded-md border border-charcoal/20 px-4 py-2.5 text-sm font-semibold text-charcoal/70 hover:border-red-300 hover:bg-red-50 hover:text-red-700 ${className}`}
      >
        <XCircle size={16} /> Cancel order
      </button>
      <Modal
        open={open}
        title="Cancel this order?"
        description={`Order ${code} has not been paid. Cancelling it releases the books held for you and gives back the voucher, if any.`}
        onClose={() => setOpen(false)}
        size="max-w-sm"
      >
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

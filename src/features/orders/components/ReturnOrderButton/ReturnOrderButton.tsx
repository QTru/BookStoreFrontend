import { useState } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import Modal from '@/components/common/Modal/Modal';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { toQueryError, type QueryError } from '@/services/axiosBaseQuery';
import { formatCurrency } from '@/utils/formatCurrency';
import type { OrderDetail, ReturnReason } from '@/types/order.types';
import { useRequestReturnMutation } from '../../services/orderApi';
import { RETURN_REASON, formatDateTime } from '../../orderLabels';

const PHYSICAL_ONLY: ReturnReason[] = ['DAMAGED', 'PRINT_DEFECT', 'WRONG_ITEM'];
const ALL_REASONS = Object.keys(RETURN_REASON) as ReturnReason[];

/**
 * "Request a return" for a completed order: pick the books (and how many copies), say why, and the shop
 * reviews it. Printed books go back to the shop; e-books and audiobooks only qualify while unopened.
 */
export default function ReturnOrderButton({ order }: { order: OrderDetail }) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [reason, setReason] = useState<ReturnReason>('CHANGED_MIND');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [send, { isLoading }] = useRequestReturnMutation();

  const lines = order.items.filter((item) => item.returnableQuantity > 0);
  const chosen = lines.filter((item) => (quantities[item.id] ?? 0) > 0);
  const hasPhysical = chosen.some((item) => item.formatType === 'PAPERBACK' || item.formatType === 'HARDCOVER');
  const hasDigital = chosen.some((item) => item.formatType === 'EBOOK' || item.formatType === 'AUDIOBOOK');

  const reasons = ALL_REASONS.filter((r) => {
    if (hasPhysical && r === 'EBOOK_DEFECT') return false;
    if (hasDigital && PHYSICAL_ONLY.includes(r)) return false;
    return true;
  });
  const activeReason = reasons.includes(reason) ? reason : 'CHANGED_MIND';

  // Same split as the shop: price of the copies minus their share of the voucher.
  const refund = chosen.reduce((sum, item) => {
    const gross = item.unitPrice * (quantities[item.id] ?? 0);
    const voucher = order.subtotal > 0 ? (order.voucherDiscount * gross) / order.subtotal : 0;
    return sum + gross - voucher;
  }, 0);

  const setQuantity = (id: number, value: number) => setQuantities((q) => ({ ...q, [id]: value }));

  const submit = async () => {
    if (chosen.length === 0) return setError('Choose at least one book to return.');
    if (activeReason === 'OTHER' && note.trim() === '') return setError('Please describe the problem.');
    setError(null);
    try {
      await send({
        code: order.orderCode,
        reason: activeReason,
        note: note.trim() || undefined,
        items: chosen.map((item) => ({ orderItemId: item.id, quantity: quantities[item.id] })),
      }).unwrap();
      setOpen(false);
      setQuantities({});
      setNote('');
      dispatch(showToast({ message: 'Return requested. We will review it and get back to you.' }));
    } catch (caught) {
      setError(toQueryError(caught as QueryError)?.message ?? 'Something went wrong');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-md border border-charcoal/20 px-4 py-2.5 text-sm font-semibold text-charcoal/70 hover:border-accent hover:text-accent"
      >
        <RotateCcw size={16} /> Request a return
      </button>
      {order.returnDeadline && (
        <p className="text-center text-xs text-charcoal/50">
          Returns accepted until {formatDateTime(order.returnDeadline)}
        </p>
      )}
      <Modal
        open={open}
        title="Return books"
        description="Choose what you want to send back. The shop reviews your request, and the refund (without shipping) follows once the books are received."
        onClose={() => setOpen(false)}
        size="max-w-lg"
      >
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-semibold">Books</legend>
          {lines.map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-md bg-charcoal/5 p-2.5 text-sm">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-medium">{item.productTitle}</p>
                <p className="text-xs text-charcoal/60">{formatCurrency(item.unitPrice)} each</p>
              </div>
              <label className="flex items-center gap-1.5 text-xs text-charcoal/70">
                Copies
                <select
                  value={quantities[item.id] ?? 0}
                  onChange={(e) => setQuantity(item.id, Number(e.target.value))}
                  className="rounded border border-charcoal/20 bg-white px-2 py-1 text-sm"
                  aria-label={`Copies of ${item.productTitle} to return`}
                >
                  {Array.from({ length: item.returnableQuantity + 1 }, (_, n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ))}
        </fieldset>

        <fieldset className="mt-4 space-y-2">
          <legend className="mb-1 text-sm font-semibold">Why are you returning them?</legend>
          {reasons.map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="return-reason"
                checked={activeReason === r}
                onChange={() => setReason(r)}
                className="accent-accent"
              />
              {RETURN_REASON[r]}
            </label>
          ))}
        </fieldset>

        <label className="mt-4 block text-sm">
          <span className="font-semibold">Details {activeReason === 'OTHER' ? '' : '(optional)'}</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            rows={3}
            className="mt-1 w-full rounded-md border border-charcoal/20 px-3 py-2 text-sm"
          />
        </label>

        <p className="mt-3 flex justify-between text-sm">
          <span className="text-charcoal/60">Estimated refund</span>
          <span className="font-bold text-accent">{formatCurrency(Math.round(refund))}</span>
        </p>
        {error && (
          <p role="alert" className="mt-2 rounded-md bg-red-50 p-2.5 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md px-4 py-2.5 text-sm font-semibold text-charcoal/70 hover:bg-charcoal/5"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {isLoading && <Loader2 size={16} className="animate-spin" />}
            Send request
          </button>
        </div>
      </Modal>
    </>
  );
}

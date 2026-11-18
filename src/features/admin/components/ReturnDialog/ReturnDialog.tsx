import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2, PackageCheck, X } from 'lucide-react';
import Modal from '@/components/common/Modal/Modal';
import { adminError } from '@/features/admin/adminErrors';
import { RETURN_BADGE } from '@/features/admin/adminLabels';
import { buttonClass } from '@/features/admin/adminStyles';
import { Badge } from '@/features/admin/components/AdminUi/AdminUi';
import {
  useApproveReturnMutation,
  useGetAdminReturnQuery,
  useRefundReturnMutation,
  useRejectReturnMutation,
} from '@/features/admin/services/adminApi';
import { formatDateTime } from '@/features/orders/orderLabels';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { formatCurrency } from '@/utils/formatCurrency';
import type { AdminReturnDetail, AdminReturnItem, RestockAction } from '@/types/admin.types';

const RESTOCK_LABEL: Record<RestockAction, string> = {
  RESTOCK: 'Back to stock',
  DISCARD: 'Discarded',
  NONE: '—',
};

const isDigital = (item: AdminReturnItem) => item.formatType === 'EBOOK' || item.formatType === 'AUDIOBOOK';

/**
 * One return request. Requested: approve (the customer sends the books back) or reject. Approved: when the books
 * arrive, say for each printed line whether it goes back on the shelf or is discarded, then mark it refunded
 * (the e-books' access is withdrawn). Rejected and refunded requests are read only.
 */
export default function ReturnDialog({ returnId, onClose }: { returnId: number | null; onClose: () => void }) {
  const open = returnId !== null;
  return (
    <Modal open={open} title={open ? `Return request #${returnId}` : ''} onClose={onClose} size="max-w-2xl">
      {open && <ReturnBody key={returnId} id={returnId} onClose={onClose} />}
    </Modal>
  );
}

function ReturnBody({ id, onClose }: { id: number; onClose: () => void }) {
  const { data, isLoading, error } = useGetAdminReturnQuery(id);
  if (isLoading) return <div className="h-56 animate-pulse rounded-lg bg-charcoal/10" />;
  if (error || !data)
    return (
      <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
        Could not load this request.
      </p>
    );
  return <ReturnForm detail={data} onClose={onClose} />;
}

function ReturnForm({ detail, onClose }: { detail: AdminReturnDetail; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { request } = detail;
  const [approve, { isLoading: approving }] = useApproveReturnMutation();
  const [reject, { isLoading: rejecting }] = useRejectReturnMutation();
  const [refund, { isLoading: refunding }] = useRefundReturnMutation();
  const [actions, setActions] = useState<Record<number, Exclude<RestockAction, 'NONE'>>>({});
  const [confirmReject, setConfirmReject] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const busy = approving || rejecting || refunding;
  const printed = detail.items.filter((item) => !isDigital(item));
  const ready = printed.every((item) => actions[item.id] === 'RESTOCK' || actions[item.id] === 'DISCARD');

  const run = async (work: () => Promise<unknown>, done: string, close = false) => {
    setBanner(null);
    try {
      await work();
      dispatch(showToast({ message: done }));
      if (close) onClose();
    } catch (caught) {
      setBanner(adminError(caught).message);
    }
  };

  return (
    <div className="space-y-5">
      {banner && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {banner}
        </p>
      )}

      <div className="grid gap-4 rounded-lg bg-charcoal/5 p-3 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-charcoal/60">Order</p>
          <Link to={`/admin/orders/${request.orderCode}`} className="font-semibold text-forest hover:underline">
            {request.orderCode}
          </Link>{' '}
          <Badge label={RETURN_BADGE[request.status].label} className={RETURN_BADGE[request.status].badge} />
          <p className="mt-2 text-xs font-semibold text-charcoal/60">Requested</p>
          <p>{formatDateTime(request.requestedAt)}</p>
          {request.resolvedAt && (
            <>
              <p className="mt-2 text-xs font-semibold text-charcoal/60">
                {request.status === 'REFUNDED' ? 'Refunded' : 'Closed'}
                {request.resolvedBy ? ` by ${request.resolvedBy}` : ''}
              </p>
              <p>{formatDateTime(request.resolvedAt)}</p>
            </>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold text-charcoal/60">Customer</p>
          <p className="font-semibold">{request.customerName}</p>
          <p className="break-all text-xs text-charcoal/60">{detail.customerEmail}</p>
          <p className="mt-2 text-xs font-semibold text-charcoal/60">Reason</p>
          <p>{request.reason}</p>
          {detail.note && <p className="mt-1 whitespace-pre-line break-words text-charcoal/70">“{detail.note}”</p>}
        </div>
      </div>

      <section aria-label="Books to return">
        <h3 className="mb-2 text-sm font-semibold">
          Books ({request.totalQuantity} {request.totalQuantity === 1 ? 'copy' : 'copies'})
        </h3>
        <ul className="divide-y divide-charcoal/10 rounded-lg ring-1 ring-charcoal/10">
          {detail.items.map((item) => (
            <li key={item.id} className="space-y-2 px-3 py-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{item.productTitle}</span>
                  <span className="text-xs text-charcoal/60">
                    {item.sku} · × {item.quantity}
                  </span>
                </span>
                <span className="shrink-0 font-semibold">{formatCurrency(item.amount)}</span>
              </div>
              {request.status === 'APPROVED' &&
                (isDigital(item) ? (
                  <p className="text-xs text-charcoal/60">E-book: the customer's access is withdrawn when refunded.</p>
                ) : (
                  <fieldset className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    <legend className="sr-only">What happens to {item.productTitle}</legend>
                    {(['RESTOCK', 'DISCARD'] as const).map((action) => (
                      <label key={action} className="flex cursor-pointer items-center gap-1.5">
                        <input
                          type="radio"
                          name={`restock-${item.id}`}
                          checked={actions[item.id] === action}
                          onChange={() => setActions((a) => ({ ...a, [item.id]: action }))}
                          className="accent-accent"
                        />
                        {action === 'RESTOCK' ? 'Back to stock (resellable)' : 'Discard (damaged)'}
                      </label>
                    ))}
                  </fieldset>
                ))}
              {request.status === 'REFUNDED' && (
                <p className="text-xs text-charcoal/60">
                  {isDigital(item) ? 'Access withdrawn' : RESTOCK_LABEL[item.restockAction]}
                </p>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 flex justify-between text-sm font-bold">
          <span>Refund (shipping not included)</span>
          <span className="text-accent">{formatCurrency(request.amount)}</span>
        </p>
      </section>

      {request.status === 'REQUESTED' && (
        <p className="text-xs text-charcoal/60">
          Approving tells the customer to send the books back. Nothing changes in stock until you receive them. A
          rejected request is final; the customer can ask again.
        </p>
      )}
      {request.status === 'APPROVED' && (
        <p className="text-xs text-charcoal/60">
          Mark it refunded once the books arrived and you paid {formatCurrency(request.amount)} back to the customer
          (outside this system). This cannot be undone.
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={buttonClass.secondary}>
          Close
        </button>
        {request.status === 'REQUESTED' && (
          <>
            {confirmReject ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void run(() => reject(request.id).unwrap(), 'Request rejected.', true)}
                className={buttonClass.danger}
              >
                {rejecting ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                Yes, reject it
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmReject(true)}
                className={buttonClass.secondary}
              >
                <X size={16} /> Reject
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => void run(() => approve(request.id).unwrap(), 'Request approved.')}
              className={buttonClass.primary}
            >
              {approving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              Approve
            </button>
          </>
        )}
        {request.status === 'APPROVED' && (
          <button
            type="button"
            disabled={busy || !ready}
            onClick={() =>
              void run(
                () =>
                  refund({
                    id: request.id,
                    items: printed.map((item) => ({ refundItemId: item.id, action: actions[item.id] })),
                  }).unwrap(),
                'Marked as refunded.',
                true,
              )
            }
            className={buttonClass.primary}
          >
            {refunding ? <Loader2 size={16} className="animate-spin" /> : <PackageCheck size={16} />}
            Books received · mark refunded
          </button>
        )}
      </div>
    </div>
  );
}

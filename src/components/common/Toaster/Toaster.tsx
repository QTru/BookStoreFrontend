import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dismissToast, selectToasts, type Toast } from '@/store/slices/toastSlice';

const AUTO_HIDE_MS = 4000;

/** Short messages at the bottom of the screen (e.g. "Added to cart · View cart", "Removed · Undo"). */
export default function Toaster() {
  const toasts = useAppSelector(selectToasts);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch();
  const close = () => dispatch(dismissToast(toast.id));

  useEffect(() => {
    const timer = window.setTimeout(() => dispatch(dismissToast(toast.id)), AUTO_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [dispatch, toast.id]);

  const Icon = toast.tone === 'warning' ? AlertTriangle : CheckCircle2;
  const actionClass = 'shrink-0 font-semibold text-accent hover:underline';

  return (
    <div
      role="status"
      className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg bg-charcoal px-4 py-3 text-sm text-paper shadow-lg"
    >
      <Icon size={18} className={`shrink-0 ${toast.tone === 'warning' ? 'text-amber-400' : 'text-emerald-400'}`} />
      <span className="min-w-0 flex-1">{toast.message}</span>
      {toast.action &&
        ('to' in toast.action ? (
          <Link to={toast.action.to} onClick={close} className={actionClass}>
            {toast.action.label}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (toast.action && 'dispatch' in toast.action) dispatch(toast.action.dispatch);
              close();
            }}
            className={actionClass}
          >
            {toast.action.label}
          </button>
        ))}
      <button type="button" onClick={close} aria-label="Dismiss" className="shrink-0 text-paper/60 hover:text-paper">
        <X size={16} />
      </button>
    </div>
  );
}

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { formatCurrency } from '@/utils/formatCurrency';
import { useAppSelector } from '@/store/hooks';
import { selectIsLoggedIn } from '@/features/auth/authSlice';
import { loginPath } from '@/features/auth/hooks/useRequireAuth';

interface CartSummaryProps {
  itemCount: number;
  /** Sale prices × quantities: the order subtotal vouchers are checked against. */
  subtotal: number;
  /** Cover price minus sale price, over all copies. */
  savings: number;
  /** Voucher taken off the subtotal (0 when none applies). */
  voucherDiscount: number;
  voucherCode: string | null;
  /** The voucher field, shown above the totals. */
  voucherSlot: ReactNode;
  /** Lines still loading or not available are not in the totals. */
  pending: boolean;
  hasPreorders: boolean;
}

export default function CartSummary({
  itemCount,
  subtotal,
  savings,
  voucherDiscount,
  voucherCode,
  voucherSlot,
  pending,
  hasPreorders,
}: CartSummaryProps) {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  return (
    <aside aria-label="Order summary" className="space-y-4 rounded-lg bg-white p-5 ring-1 ring-charcoal/10">
      <h2 className="font-serif text-xl font-bold">Order summary</h2>
      {voucherSlot}
      <dl className="space-y-2 border-t border-charcoal/10 pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-charcoal/70">Items ({itemCount})</dt>
          <dd>{formatCurrency(subtotal + savings)}</dd>
        </div>
        {savings > 0 && (
          <div className="flex justify-between text-accent">
            <dt>Book discounts</dt>
            <dd>−{formatCurrency(savings)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-charcoal/70">Subtotal</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        {voucherDiscount > 0 && (
          <div className="flex justify-between text-accent">
            <dt>Voucher ({voucherCode})</dt>
            <dd>−{formatCurrency(voucherDiscount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-charcoal/70">Shipping</dt>
          <dd className="text-charcoal/60">Calculated at checkout</dd>
        </div>
        <div className="flex justify-between border-t border-charcoal/10 pt-3 text-base font-bold">
          <dt>Total</dt>
          <dd>{formatCurrency(subtotal - voucherDiscount)}</dd>
        </div>
      </dl>
      {voucherDiscount > 0 && <p className="text-xs text-charcoal/50">The voucher is confirmed again at checkout.</p>}
      {pending && (
        <p className="text-xs text-charcoal/50">Some items are still loading or unavailable and are not counted.</p>
      )}
      {hasPreorders && (
        <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-800">
          Pre-ordered items ship separately once they are back in stock. In-stock items ship first.
        </p>
      )}
      {isLoggedIn ? (
        <button
          type="button"
          disabled
          title="Checkout is coming soon"
          className="w-full cursor-not-allowed rounded-md bg-accent py-3 font-semibold text-white opacity-50"
        >
          Checkout (coming soon)
        </button>
      ) : (
        // Checkout needs an account; the cart is kept and the user comes back here after logging in.
        <Link
          to={loginPath('/cart')}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-accent py-3 font-semibold text-white hover:opacity-90"
        >
          <LogIn size={18} /> Log in to checkout
        </Link>
      )}
    </aside>
  );
}

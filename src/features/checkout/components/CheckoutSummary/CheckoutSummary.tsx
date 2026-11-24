import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Loader2, Lock, Truck } from 'lucide-react';
import BookCover from '@/components/common/BookCover/BookCover';
import { FORMAT_LABELS } from '@/features/catalogue/catalogueLabels';
import { formatCurrency } from '@/utils/formatCurrency';
import type { CheckoutQuote } from '@/types/checkout.types';

interface CheckoutSummaryProps {
  quote: CheckoutQuote;
  /** The order is being placed. */
  placing: boolean;
  /** The quote is being fetched again (after a change was reported): the button waits. */
  refreshing: boolean;
  onPlaceOrder: () => void;
}

function Row({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className={`flex justify-between gap-3 ${tone ?? ''}`}>
      <dt className={tone ? '' : 'text-charcoal/70'}>{label}</dt>
      <dd className="shrink-0">{value}</dd>
    </div>
  );
}

/** The lines and amounts as the server priced them, and the "Place order" button. */
export default function CheckoutSummary({ quote, placing, refreshing, onPlaceOrder }: CheckoutSummaryProps) {
  const copies = quote.lines.reduce((sum, l) => sum + l.quantity, 0);
  return (
    <aside aria-label="Order summary" className="space-y-4 rounded-lg bg-white p-5 ring-1 ring-charcoal/10">
      <h2 className="font-serif text-xl font-bold">Order summary</h2>

      <ul className="max-h-80 space-y-3 overflow-y-auto pr-1">
        {quote.lines.map((line) => (
          <li key={line.variantId} className="flex gap-3">
            <Link to={`/books/${line.slug}`} className="w-12 shrink-0">
              <BookCover src={line.coverUrl} title={line.title} iconSize={16} className="rounded" />
            </Link>
            <div className="min-w-0 flex-1 text-sm">
              <Link to={`/books/${line.slug}`} className="line-clamp-2 font-semibold hover:text-accent">
                {line.title}
              </Link>
              <p className="text-xs text-charcoal/60">
                {FORMAT_LABELS[line.formatType]} · {line.quantity} × {formatCurrency(line.unitPrice)}
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold">{formatCurrency(line.amount)}</p>
          </li>
        ))}
      </ul>

      <dl className="space-y-2 border-t border-charcoal/10 pt-4 text-sm">
        <Row label={`Subtotal (${copies} ${copies === 1 ? 'item' : 'items'})`} value={formatCurrency(quote.subtotal)} />
        {quote.voucherDiscount > 0 && (
          <Row
            label={`Voucher (${quote.voucherCode})`}
            value={`−${formatCurrency(quote.voucherDiscount)}`}
            tone="text-accent"
          />
        )}
        <Row
          label="Shipping"
          value={
            !quote.requiresAddress ? 'No shipping' : quote.shippingFee > 0 ? formatCurrency(quote.shippingFee) : 'Free'
          }
        />
        <div className="flex justify-between border-t border-charcoal/10 pt-3 text-base font-bold">
          <dt>Total</dt>
          <dd className="text-accent">{formatCurrency(quote.total)}</dd>
        </div>
      </dl>

      {quote.voucherReason && (
        <p className="flex items-start gap-2 rounded-md bg-amber-50 p-3 text-xs text-amber-800">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <span>
            {quote.voucherReason}.{' '}
            <Link to="/cart" className="font-semibold underline">
              Change it in your cart
            </Link>
          </span>
        </p>
      )}
      {quote.freeShippingRemaining > 0 && (
        <p className="flex items-start gap-2 rounded-md bg-forest/5 p-3 text-xs text-forest">
          <Truck size={14} className="mt-0.5 shrink-0" />
          <span>
            Add {formatCurrency(quote.freeShippingRemaining)} more for free shipping (orders from{' '}
            {formatCurrency(quote.freeShippingFrom)}).
          </span>
        </p>
      )}
      {quote.soldOutCount > 0 && (
        <p className="text-xs text-charcoal/60">
          {quote.soldOutCount === 1
            ? '1 out-of-stock item stays in your cart and is not part of this order.'
            : `${quote.soldOutCount} out-of-stock items stay in your cart and are not part of this order.`}
        </p>
      )}

      <button
        type="button"
        onClick={onPlaceOrder}
        disabled={placing || refreshing}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-accent py-3 font-semibold text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
      >
        {placing ? (
          <>
            <Loader2 size={18} className="animate-spin" /> Placing order…
          </>
        ) : (
          <>
            <Lock size={16} /> Place order · {formatCurrency(quote.total)}
          </>
        )}
      </button>
      <Link to="/cart" className="flex items-center justify-center gap-1 text-sm text-charcoal/60 hover:text-accent">
        <ArrowLeft size={14} /> Back to cart
      </Link>
    </aside>
  );
}

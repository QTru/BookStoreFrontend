import { Link } from 'react-router-dom';
import { AlertCircle, Trash2 } from 'lucide-react';
import BookCover from '@/components/common/BookCover/BookCover';
import QuantityStepper from '@/components/common/QuantityStepper/QuantityStepper';
import type { BookDetail, Variant } from '@/types/bookDetail.types';
import type { CartLine } from '@/types/cart.types';
import { formatCurrency } from '@/utils/formatCurrency';
import { FORMAT_LABELS } from '@/features/catalogue/catalogueLabels';
import { isDigital } from '@/features/book-detail/bookDetailLabels';
import { isSoldOut, maxQuantity } from '../../cartRules';
import { useCartActions } from '../../hooks/useCartActions';

interface CartLineItemProps {
  line: CartLine;
  index: number;
  book: BookDetail;
  variant: Variant;
}

const variantLabel = (v: Variant) =>
  `${FORMAT_LABELS[v.formatType]} – ${formatCurrency(v.salePrice)}${isSoldOut(v) ? ' (Out of stock)' : ''}`;

/**
 * One edition in the cart: change format, quantity (− at 1 removes) or remove it.
 * A sold-out edition keeps its line (greyed, quantity locked) until switched to another format or removed.
 */
export default function CartLineItem({ line, index, book, variant }: CartLineItemProps) {
  const actions = useCartActions();
  const max = maxQuantity(variant);
  const soldOut = max === 0;
  const authors = book.contributors.filter((c) => c.role === 'AUTHOR').map((c) => c.name);
  const discountPercent =
    variant.salePrice < variant.coverPrice ? Math.round((1 - variant.salePrice / variant.coverPrice) * 100) : 0;
  const href = `/books/${book.slug}?variant=${variant.id}`;

  return (
    <li className="flex gap-3 py-4 sm:gap-4">
      <Link
        to={href}
        className={`w-16 shrink-0 overflow-hidden rounded sm:w-20 ${soldOut ? 'opacity-50 grayscale' : ''}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        <BookCover src={book.coverImageUrl} title={book.title} iconSize={20} />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          <Link to={href} className="line-clamp-2 font-serif font-bold leading-snug hover:text-accent">
            {book.title}
          </Link>
          {authors.length > 0 && <p className="truncate text-sm text-charcoal/60">{authors.join(', ')}</p>}

          <label className="block">
            <span className="sr-only">Format</span>
            <select
              value={variant.id}
              onChange={(event) => {
                const next = book.variants.find((v) => v.id === Number(event.target.value));
                if (next) actions.changeVariant(line, next);
              }}
              className="max-w-full rounded-md border border-charcoal/20 bg-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            >
              {book.variants.map((v) => (
                // Other sold-out editions can't be switched to.
                <option key={v.id} value={v.id} disabled={v.id !== variant.id && isSoldOut(v)}>
                  {variantLabel(v)}
                </option>
              ))}
            </select>
          </label>

          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-semibold text-accent">{formatCurrency(variant.salePrice)}</span>
            {discountPercent > 0 && (
              <>
                <span className="text-xs text-charcoal/40 line-through">{formatCurrency(variant.coverPrice)}</span>
                <span className="text-xs font-semibold text-accent">-{discountPercent}%</span>
              </>
            )}
          </p>
          {soldOut ? (
            <p className="text-xs font-semibold text-red-600">Out of stock – switch format or remove</p>
          ) : (
            line.quantity >= max && max > 1 && <p className="text-xs text-charcoal/50">Max {max} in stock</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:flex-col sm:flex-nowrap sm:items-end">
          {isDigital(variant) ? (
            <span className="text-sm text-charcoal/60">Qty 1</span>
          ) : soldOut ? (
            <span className="text-sm text-charcoal/60">Qty {line.quantity}</span>
          ) : (
            <QuantityStepper
              size="sm"
              min={0}
              value={line.quantity}
              max={max}
              onChange={(quantity) => actions.setQuantity(line, index, book.title, variant, quantity)}
            />
          )}
          <span className={soldOut ? 'text-charcoal/40 line-through' : 'font-bold'}>
            {formatCurrency(variant.salePrice * line.quantity)}
          </span>
          <button
            type="button"
            onClick={() => actions.remove(line, index, book.title)}
            aria-label={`Remove ${book.title}`}
            className="flex items-center gap-1 p-1 text-xs text-charcoal/50 hover:text-red-600"
          >
            {/* Icon only on phones, where the row has no room for the word. */}
            <Trash2 size={16} /> <span className="hidden sm:inline">Remove</span>
          </button>
        </div>
      </div>
    </li>
  );
}

/** A line whose book could not be shown: no longer for sale, or the request failed. */
export function CartLineProblem({
  title,
  message,
  onRemove,
  onRetry,
}: {
  title: string;
  message: string;
  onRemove: () => void;
  onRetry?: () => void;
}) {
  return (
    <li className="flex items-center gap-3 py-4 text-sm text-charcoal/60">
      <AlertCircle size={20} className="shrink-0 text-amber-600" />
      <span className="min-w-0 flex-1">
        <span className="font-semibold text-charcoal">{title}</span> – {message}
      </span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-semibold text-accent hover:underline">
          Try again
        </button>
      )}
      <button type="button" onClick={onRemove} className="font-semibold hover:text-red-600">
        Remove
      </button>
    </li>
  );
}

export function CartLineSkeleton() {
  return (
    <li className="flex animate-pulse gap-4 py-4" aria-hidden="true">
      <div className="aspect-[2/3] w-16 rounded bg-charcoal/10 sm:w-20" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 rounded bg-charcoal/10" />
        <div className="h-3 w-1/3 rounded bg-charcoal/10" />
        <div className="h-7 w-40 rounded bg-charcoal/10" />
      </div>
    </li>
  );
}

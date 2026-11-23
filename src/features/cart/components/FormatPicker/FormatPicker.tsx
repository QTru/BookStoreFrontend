import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { CalendarClock, ShoppingCart, X } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import type { Variant } from '@/types/bookDetail.types';
import { formatCurrency } from '@/utils/formatCurrency';
import { useGetBookDetailQuery } from '@/features/book-detail/services/bookDetailApi';
import { isDigital } from '@/features/book-detail/bookDetailLabels';
import { FORMAT_LABELS } from '@/features/catalogue/catalogueLabels';
import { selectCartLines } from '../../cartSlice';
import { maxQuantity } from '../../cartRules';
import { useAddToCart } from '../../hooks/useAddToCart';

interface FormatPickerProps {
  slug: string;
  title: string;
  /** The button that opened the picker: the popover sits under it, and focus returns to it. */
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

const PANEL_WIDTH = 320;
const SM_BREAKPOINT = 640;

/**
 * Choose an edition (format) with its price and discount, then add it to the cart.
 * A popover under the button on larger screens, a bottom sheet on phones. Rendered in a portal,
 * so scrolling containers (home shelves) cannot clip it.
 */
export default function FormatPicker({ slug, title, anchorRef, onClose }: FormatPickerProps) {
  // Same cache entry as the book page: opening the picker also prefetches it.
  const { data: book, isLoading, error, refetch } = useGetBookDetailQuery(slug);
  const lines = useAppSelector(selectCartLines);
  const addToCart = useAddToCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<CSSProperties | undefined>(undefined);

  // Desktop: place under the anchor, kept inside the viewport. Phones use the bottom sheet classes.
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor || window.innerWidth < SM_BREAKPOINT) return;
    const rect = anchor.getBoundingClientRect();
    const left = Math.min(Math.max(8, rect.right - PANEL_WIDTH), window.innerWidth - PANEL_WIDTH - 8);
    const spaceBelow = window.innerHeight - rect.bottom;
    // Open upwards when there is little room below the button.
    setPosition(
      spaceBelow > 280
        ? { top: rect.bottom + 6, left, width: PANEL_WIDTH }
        : { bottom: window.innerHeight - rect.top + 6, left, width: PANEL_WIDTH },
    );
  }, [anchorRef]);

  // Focus moves into the picker and back to the button afterwards; Esc / scroll / resize close it.
  useEffect(() => {
    const anchor = anchorRef.current;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const onScroll = (event: Event) => {
      // Scrolling inside the sheet itself is fine.
      if (!panelRef.current?.contains(event.target as Node)) onClose();
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onClose);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onClose);
      anchor?.focus();
    };
  }, [anchorRef, onClose]);

  const add = (variant: Variant) => {
    addToCart(variant, slug, title);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-40">
      {/* Clicking outside closes; dimmed only for the phone bottom sheet. */}
      <div className="absolute inset-0 bg-charcoal/40 sm:bg-transparent" onClick={onClose} aria-hidden="true" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Choose a format for ${title}`}
        tabIndex={-1}
        style={position}
        className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-2xl bg-white p-4 shadow-2xl focus:outline-none sm:inset-x-auto sm:bottom-auto sm:max-h-96 sm:rounded-lg sm:ring-1 sm:ring-charcoal/10"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide text-charcoal/50">Choose a format</p>
            <p className="line-clamp-2 font-serif font-bold leading-snug">{title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 p-1 text-charcoal/50 hover:text-charcoal"
          >
            <X size={18} />
          </button>
        </div>

        {isLoading ? (
          <ul className="space-y-2" aria-busy="true">
            {[0, 1].map((i) => (
              <li key={i} className="h-16 animate-pulse rounded-md bg-charcoal/10" />
            ))}
          </ul>
        ) : error || !book ? (
          <div role="alert" className="flex items-center gap-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
            <span className="flex-1">{error?.message ?? 'Failed to load formats'}</span>
            <button type="button" onClick={() => void refetch()} className="font-semibold underline">
              Try again
            </button>
          </div>
        ) : (
          <ul className="space-y-2">
            {book.variants.map((variant) => {
              const inCart = lines.find((l) => l.variantId === variant.id)?.quantity ?? 0;
              return (
                <VariantRow
                  key={variant.id}
                  variant={variant}
                  inCart={inCart}
                  full={inCart >= maxQuantity(variant)}
                  onAdd={() => add(variant)}
                />
              );
            })}
          </ul>
        )}
      </div>
    </div>,
    document.body,
  );
}

function VariantRow({
  variant,
  inCart,
  full,
  onAdd,
}: {
  variant: Variant;
  inCart: number;
  full: boolean;
  onAdd: () => void;
}) {
  const discountPercent =
    variant.salePrice < variant.coverPrice ? Math.round((1 - variant.salePrice / variant.coverPrice) * 100) : 0;
  const preorder = !variant.inStock;

  let status: string;
  if (isDigital(variant)) status = 'Digital – instant access';
  else if (preorder) status = 'Pre-order – ships when restocked';
  else status = `In stock (${variant.availableQuantity})`;

  return (
    <li className="flex items-center gap-3 rounded-md border border-charcoal/10 p-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{FORMAT_LABELS[variant.formatType]}</p>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold text-accent">{formatCurrency(variant.salePrice)}</span>
          {discountPercent > 0 && (
            <>
              <span className="text-xs text-charcoal/40 line-through">{formatCurrency(variant.coverPrice)}</span>
              <span className="rounded bg-accent px-1 text-[11px] font-bold text-white">-{discountPercent}%</span>
            </>
          )}
        </p>
        <p className={`text-xs ${preorder ? 'text-amber-700' : 'text-charcoal/60'}`}>
          {status}
          {inCart > 0 && <span className="text-forest"> · In cart: {inCart}</span>}
        </p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        disabled={full}
        className={`flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-charcoal/10 disabled:text-charcoal/40 ${
          preorder
            ? 'border border-forest text-forest hover:bg-forest hover:text-paper'
            : 'bg-forest text-paper hover:opacity-90'
        }`}
      >
        {preorder ? <CalendarClock size={15} /> : <ShoppingCart size={15} />}
        {full ? 'Max' : preorder ? 'Pre-order' : 'Add'}
      </button>
    </li>
  );
}

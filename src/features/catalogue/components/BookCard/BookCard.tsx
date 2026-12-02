import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import BookCover from '@/components/common/BookCover/BookCover';
import StarRating from '@/components/common/StarRating/StarRating';
import type { BookSummary } from '@/types/catalogue.types';
import { formatCurrency } from '@/utils/formatCurrency';
import FormatPicker from '@/features/cart/components/FormatPicker/FormatPicker';
import { trackClick, useImpression } from '@/features/tracking';
import { FORMAT_LABELS } from '../../catalogueLabels';

interface BookCardProps {
  book: BookSummary;
  /** Where the card is shown (home shelf, search, related, ...) and its rank there: reported with its impression and click. */
  surface?: string;
  position?: number;
  /** The recommendation list the card belongs to (the recommender sets it). */
  requestId?: string;
  /** A line under the authors, e.g. why the book is recommended. */
  note?: string;
}

const formatAuthors = (authors: string[]) =>
  authors.length <= 2 ? authors.join(', ') : `${authors.slice(0, 2).join(', ')} +${authors.length - 2}`;

export default function BookCard({ book, surface = 'other', position, requestId, note }: BookCardProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closePicker = useCallback(() => setPickerOpen(false), []);
  const impressionRef = useImpression<HTMLElement>(book.id, surface, position, requestId);
  const discountPercent =
    book.minSalePrice < book.minCoverPrice ? Math.round((1 - book.minSalePrice / book.minCoverPrice) * 100) : 0;

  return (
    <article
      ref={impressionRef}
      className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-charcoal/5 transition-shadow hover:shadow-md"
    >
      <BookCover src={book.coverImageUrl} title={book.title} imageClassName="group-hover:scale-105">
        {discountPercent > 0 && (
          <span className="absolute left-2 top-2 rounded bg-accent px-1.5 py-0.5 text-xs font-bold text-white">
            -{discountPercent}%
          </span>
        )}
      </BookCover>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-2 font-serif font-bold leading-snug">
          {/* The whole card is clickable; the cart button sits above this link. */}
          <Link
            to={`/books/${book.slug}`}
            onClick={() => trackClick(book.id, surface, position, requestId)}
            onAuxClick={() => trackClick(book.id, surface, position, requestId)}
            className="after:absolute after:inset-0 hover:text-accent"
          >
            {book.title}
          </Link>
        </h3>
        <p className="truncate text-sm text-charcoal/60">{formatAuthors(book.authors)}</p>
        {note && <p className="line-clamp-2 text-xs font-medium text-forest">{note}</p>}

        {book.reviewCount > 0 ? (
          <StarRating rating={book.avgRating} reviewCount={book.reviewCount} />
        ) : (
          <p className="text-xs text-charcoal/40">No reviews yet</p>
        )}

        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold text-accent">
            {book.hasPriceRange && <span className="text-xs font-normal text-charcoal/60">From </span>}
            {formatCurrency(book.minSalePrice)}
          </span>
          {discountPercent > 0 && (
            <span className="text-xs text-charcoal/40 line-through">{formatCurrency(book.minCoverPrice)}</span>
          )}
        </div>

        <ul className="flex flex-wrap gap-1">
          {book.formats.map((format) => (
            <li key={format} className="rounded bg-charcoal/5 px-1.5 py-0.5 text-[11px] text-charcoal/70">
              {FORMAT_LABELS[format]}
            </li>
          ))}
        </ul>

        {/* Opens the format picker (price per edition). Disabled when every edition is sold out. */}
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setPickerOpen(true)}
          disabled={!book.inStock}
          aria-haspopup="dialog"
          aria-expanded={pickerOpen}
          className="relative z-10 mt-auto flex items-center justify-center gap-2 rounded-md bg-forest py-2 text-sm font-semibold text-paper transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:bg-charcoal/10 disabled:text-charcoal/50"
        >
          <ShoppingCart size={16} /> {book.inStock ? 'Add to cart' : 'Out of stock'}
        </button>
      </div>

      {pickerOpen && <FormatPicker slug={book.slug} title={book.title} anchorRef={buttonRef} onClose={closePicker} />}
    </article>
  );
}

import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, ShoppingCart } from 'lucide-react';
import BookCover from '@/components/common/BookCover/BookCover';
import StarRating from '@/components/common/StarRating/StarRating';
import type { BookSummary } from '@/types/catalogue.types';
import { formatCurrency } from '@/utils/formatCurrency';
import FormatPicker from '@/features/cart/components/FormatPicker/FormatPicker';
import { FORMAT_LABELS } from '../../catalogueLabels';

interface BookCardProps {
  book: BookSummary;
}

const formatAuthors = (authors: string[]) =>
  authors.length <= 2 ? authors.join(', ') : `${authors.slice(0, 2).join(', ')} +${authors.length - 2}`;

export default function BookCard({ book }: BookCardProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closePicker = useCallback(() => setPickerOpen(false), []);
  const discountPercent =
    book.minSalePrice < book.minCoverPrice
      ? Math.round((1 - book.minSalePrice / book.minCoverPrice) * 100)
      : 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-charcoal/5 transition-shadow hover:shadow-md">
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
          <Link to={`/books/${book.slug}`} className="after:absolute after:inset-0 hover:text-accent">
            {book.title}
          </Link>
        </h3>
        <p className="truncate text-sm text-charcoal/60">{formatAuthors(book.authors)}</p>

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

        {/* Opens the format picker (price per edition). Out of stock is still orderable as a pre-order. */}
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setPickerOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={pickerOpen}
          className={`relative z-10 mt-auto flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold transition-colors ${
            book.inStock
              ? 'bg-forest text-paper hover:opacity-90'
              : 'border border-forest bg-white text-forest hover:bg-forest hover:text-paper'
          }`}
        >
          {book.inStock ? (
            <>
              <ShoppingCart size={16} /> Add to cart
            </>
          ) : (
            <>
              <CalendarClock size={16} /> Pre-order
            </>
          )}
        </button>
      </div>

      {pickerOpen && <FormatPicker slug={book.slug} title={book.title} anchorRef={buttonRef} onClose={closePicker} />}
    </article>
  );
}

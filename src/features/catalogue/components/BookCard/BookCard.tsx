import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShoppingCart } from 'lucide-react';
import StarRating from '@/components/common/StarRating/StarRating';
import type { BookSummary } from '@/types/catalogue.types';
import { formatCurrency } from '@/utils/formatCurrency';
import { FORMAT_LABELS } from '../../catalogueLabels';

interface BookCardProps {
  book: BookSummary;
  onAddToCart: (book: BookSummary) => void;
}

const formatAuthors = (authors: string[]) =>
  authors.length <= 2 ? authors.join(', ') : `${authors.slice(0, 2).join(', ')} +${authors.length - 2}`;

export default function BookCard({ book, onAddToCart }: BookCardProps) {
  // Missing, broken or slow cover URL -> the placeholder stays visible.
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const discountPercent =
    book.minSalePrice < book.minCoverPrice
      ? Math.round((1 - book.minSalePrice / book.minCoverPrice) * 100)
      : 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-charcoal/5 transition-shadow hover:shadow-md">
      <div className="relative aspect-[2/3] bg-forest/5">
        {/* Placeholder stays underneath until the cover has actually loaded. */}
        <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-forest/40">
          <BookOpen size={40} />
          <span className="line-clamp-3 font-serif text-sm text-forest/60">{book.title}</span>
        </div>
        {book.coverImageUrl && !imageFailed && (
          <img
            src={book.coverImageUrl}
            alt=""
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
            className={`absolute inset-0 size-full object-cover transition group-hover:scale-105 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}
        {discountPercent > 0 && (
          <span className="absolute left-2 top-2 rounded bg-accent px-1.5 py-0.5 text-xs font-bold text-white">
            -{discountPercent}%
          </span>
        )}
      </div>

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

        <button
          type="button"
          onClick={() => onAddToCart(book)}
          disabled={!book.inStock}
          className="relative z-10 mt-auto flex items-center justify-center gap-2 rounded-md bg-forest py-2 text-sm font-semibold text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-charcoal/20 disabled:text-charcoal/50"
        >
          {book.inStock ? (
            <>
              <ShoppingCart size={16} /> Add to cart
            </>
          ) : (
            'Out of stock'
          )}
        </button>
      </div>
    </article>
  );
}

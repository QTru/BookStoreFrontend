import { Link } from 'react-router-dom';
import BookCard from '@/features/catalogue/components/BookCard/BookCard';
import BookCardSkeleton from '@/features/catalogue/components/BookCard/BookCardSkeleton';
import type { BookSummary } from '@/types/catalogue.types';
import { toSurface } from '@/features/tracking';
import { useDragScroll } from '../../hooks/useDragScroll';

interface BookShelfProps {
  title: string;
  books: BookSummary[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  /** Catalogue link showing the same list (and sharing its cache entry). */
  viewAllTo?: string;
  /** Where the cards are reported to be shown (default: named after the title). */
  surface?: string;
  /** The recommendation list the cards belong to. */
  requestId?: string;
  /** A line for some cards (book id to text), e.g. why each is recommended. */
  notes?: ReadonlyMap<number, string>;
}

const SKELETON_COUNT = 5;
const ITEM_CLASS = 'w-40 shrink-0 snap-start sm:w-44';

/**
 * One horizontally scrolling row of book cards, without a scrollbar: drag with the mouse,
 * swipe on touch screens, or Tab through the cards. Renders nothing when loaded and empty.
 */
export default function BookShelf({
  title,
  books,
  loading,
  error,
  onRetry,
  viewAllTo,
  surface,
  requestId,
  notes,
}: BookShelfProps) {
  const dragScrollRef = useDragScroll();

  if (!loading && !error && books.length === 0) return null;

  const headingId = `shelf-${title.toLowerCase().replace(/\W+/g, '-')}`;

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 id={headingId} className="font-serif text-2xl font-bold">
          {title}
        </h2>
        {viewAllTo && (
          <Link to={viewAllTo} className="text-sm font-semibold text-accent hover:underline">
            View all
          </Link>
        )}
      </div>

      {/* Each shelf fails on its own; the other shelves keep working. */}
      {error && books.length === 0 ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-md bg-red-50 p-4 text-sm text-red-700">
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md bg-red-700 px-3 py-1.5 font-semibold text-white hover:opacity-90"
          >
            Try again
          </button>
        </div>
      ) : (
        // py-1 px-1 -mx-1: room for the card rings/shadows, which overflow-x would clip.
        // Scrollbar hidden; snapping pauses while dragging so the row follows the mouse.
        <ul
          ref={dragScrollRef}
          className="-mx-1 flex cursor-grab snap-x select-none gap-4 overflow-x-auto px-1 py-1 [scrollbar-width:none] data-[dragging=true]:cursor-grabbing data-[dragging=true]:snap-none [&::-webkit-scrollbar]:hidden"
        >
          {loading
            ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <li key={i} className={ITEM_CLASS}>
                  <BookCardSkeleton />
                </li>
              ))
            : books.map((book, index) => (
                // grid: the card fills the item, so every card in the row has the same height.
                <li key={book.id} className={`${ITEM_CLASS} grid`}>
                  <BookCard
                    book={book}
                    surface={surface ?? toSurface(`shelf ${title}`)}
                    position={index}
                    requestId={requestId}
                    note={notes?.get(book.id)}
                  />
                </li>
              ))}
        </ul>
      )}
    </section>
  );
}

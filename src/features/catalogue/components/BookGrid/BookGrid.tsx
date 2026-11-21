import { SearchX } from 'lucide-react';
import type { BookSummary } from '@/types/catalogue.types';
import BookCard from '../BookCard/BookCard';
import BookCardSkeleton from '../BookCard/BookCardSkeleton';

interface BookGridProps {
  books: BookSummary[] | null;
  loading: boolean;
  skeletonCount: number;
  onAddToCart: (book: BookSummary) => void;
  onClearFilters: () => void;
}

const gridClass = 'grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4';

export default function BookGrid({ books, loading, skeletonCount, onAddToCart, onClearFilters }: BookGridProps) {
  // First load: nothing to show yet.
  if (books === null) {
    return (
      <div className={gridClass}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <BookCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (books.length === 0 && !loading) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg bg-white py-16 text-center ring-1 ring-charcoal/5">
        <SearchX size={40} className="text-charcoal/30" />
        <h2 className="font-serif text-xl font-bold">No books match these filters</h2>
        <p className="text-sm text-charcoal/60">Try removing a filter or widening the price range.</p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          Clear filters
        </button>
      </div>
    );
  }

  // Later loads: keep the previous page visible but dimmed.
  return (
    <div className={`${gridClass} transition-opacity ${loading ? 'opacity-50' : ''}`} aria-busy={loading}>
      {books.map((book) => (
        <BookCard key={book.id} book={book} onAddToCart={onAddToCart} />
      ))}
    </div>
  );
}

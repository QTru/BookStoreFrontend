import BookCard from '@/features/catalogue/components/BookCard/BookCard';
import type { BookSummary } from '@/types/catalogue.types';

interface RelatedBooksProps {
  title: string;
  books: BookSummary[];
  onAddToCart: (book: BookSummary) => void;
}

/** A row of catalogue cards; renders nothing when the list is empty. */
export default function RelatedBooks({ title, books, onAddToCart }: RelatedBooksProps) {
  if (books.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="mb-4 font-serif text-2xl font-bold">{title}</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {books.map((book) => (
          <BookCard key={book.id} book={book} onAddToCart={onAddToCart} />
        ))}
      </div>
    </section>
  );
}

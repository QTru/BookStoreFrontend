import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BookCover from '@/components/common/BookCover/BookCover';
import SearchBar from '@/components/common/SearchBar/SearchBar';
import type { BookSummary } from '@/types/catalogue.types';

interface HeroSectionProps {
  /** Up to three books fanned out on the right (desktop only). */
  featured: BookSummary[];
}

// Back-left, front-centre, back-right.
const FAN = [
  'left-0 top-8 -rotate-6',
  'left-1/2 top-0 z-10 -translate-x-1/2 shadow-2xl',
  'right-0 top-8 rotate-6',
];

export default function HeroSection({ featured }: HeroSectionProps) {
  const covers = featured.slice(0, 3);

  return (
    <section className="overflow-hidden rounded-2xl bg-forest text-paper">
      <div className="grid items-center gap-8 px-6 py-10 sm:px-10 md:py-14 lg:grid-cols-[1fr_22rem]">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Online bookstore</p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-tight md:text-5xl">
            Find your next favourite read
          </h1>
          <p className="mt-4 text-paper/75">
            Thousands of titles in print, e-book and audiobook, delivered to your door or straight to your device.
          </p>
          <div className="mt-6">
            <SearchBar variant="hero" />
          </div>
          <Link
            to="/catalogue"
            className="mt-5 inline-flex items-center gap-2 font-semibold text-paper transition-colors hover:text-accent"
          >
            Browse the catalogue <ArrowRight size={18} />
          </Link>
        </div>

        {covers.length > 0 && (
          <div className="relative hidden h-80 lg:block" aria-label="Bestsellers">
            {covers.map((book, i) => (
              <Link
                key={book.id}
                to={`/books/${book.slug}`}
                title={book.title}
                className={`absolute w-40 overflow-hidden rounded-md shadow-xl ring-1 ring-paper/10 transition-transform hover:-translate-y-2 ${FAN[i]}`}
              >
                <BookCover src={book.coverImageUrl} title={book.title} loading="eager" className="bg-paper" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

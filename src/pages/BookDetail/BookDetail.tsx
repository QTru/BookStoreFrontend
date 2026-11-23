import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { BookX } from 'lucide-react';
import BookCover from '@/components/common/BookCover/BookCover';
import StarRating from '@/components/common/StarRating/StarRating';
import type { BookSummary } from '@/types/catalogue.types';
import type { BookDetail as BookDetailData, Variant } from '@/types/bookDetail.types';
import { useGetBookDetailQuery, useGetRelatedBooksQuery } from '@/features/book-detail/services/bookDetailApi';
import { ROLE_LABELS, defaultVariant } from '@/features/book-detail/bookDetailLabels';
import Breadcrumb from '@/features/book-detail/components/Breadcrumb/Breadcrumb';
import VariantSelector from '@/features/book-detail/components/VariantSelector/VariantSelector';
import PurchasePanel from '@/features/book-detail/components/PurchasePanel/PurchasePanel';
import DetailTabs from '@/features/book-detail/components/DetailTabs/DetailTabs';
import SpecsTab from '@/features/book-detail/components/SpecsTab/SpecsTab';
import ReviewsTab from '@/features/book-detail/components/ReviewsTab/ReviewsTab';
import RelatedBooks from '@/features/book-detail/components/RelatedBooks/RelatedBooks';

// Placeholders until cart / checkout / wishlist / sample reader exist.
const logAction = (action: string, ...details: unknown[]) => console.log(action, ...details);
const handleAddRelatedToCart = (book: BookSummary) => logAction('Add to cart:', book.id, book.title);

export default function BookDetail() {
  const { slug = '' } = useParams();
  // Cached per slug; refetches on window focus (price / stock may have changed).
  const { data: book, currentData, isFetching, error, refetch } = useGetBookDetailQuery(slug, { skip: !slug });

  // A new book opened from "related books" should start at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  // currentData is undefined while a different book is loading.
  if (isFetching && currentData === undefined) return <BookDetailSkeleton />;

  if (error && 'status' in error && error.status === 404) {
    return (
      <section className="flex flex-col items-center gap-3 py-16 text-center">
        <BookX size={48} className="text-charcoal/30" />
        <h1 className="font-serif text-3xl font-bold">Book not found</h1>
        <p className="text-charcoal/60">This book does not exist or is no longer for sale.</p>
        <Link to="/catalogue" className="mt-2 rounded-md bg-accent px-5 py-2.5 font-semibold text-white hover:opacity-90">
          Browse the catalogue
        </Link>
      </section>
    );
  }

  if (error || !book) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 rounded-md bg-red-50 p-4 text-sm text-red-700">
        <span className="flex-1">{error?.message ?? 'Failed to load the book.'}</span>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-md bg-red-700 px-3 py-1.5 font-semibold text-white hover:opacity-90"
        >
          Try again
        </button>
      </div>
    );
  }

  // key: a different book starts with fresh tab / quantity state.
  return <BookDetailView key={slug} book={book} />;
}

function BookDetailView({ book }: { book: BookDetailData }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('description');
  const tabsRef = useRef<HTMLDivElement>(null);
  const related = useGetRelatedBooksQuery(book.slug);

  // Selected edition lives in ?variant= so the link can be shared.
  const requestedId = Number(searchParams.get('variant'));
  const variant: Variant | undefined =
    book.variants.find((v) => v.id === requestedId) ?? defaultVariant(book.variants);

  const selectVariant = (next: Variant) =>
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        params.set('variant', String(next.id));
        return params;
      },
      { replace: true },
    );

  const showReviews = () => {
    setActiveTab('reviews');
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const authors = book.contributors.filter((c) => c.role === 'AUTHOR');
  const otherContributors = book.contributors.filter((c) => c.role !== 'AUTHOR');

  if (!variant) return null; // The API never returns a book without variants.

  return (
    <article>
      <Breadcrumb categories={book.breadcrumb} />

      <div className="grid gap-8 md:grid-cols-[minmax(0,18rem)_1fr] lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12">
        <BookCover
          key={book.coverImageUrl}
          src={book.coverImageUrl}
          title={book.title}
          iconSize={64}
          loading="eager"
          className="mx-auto w-full max-w-44 rounded-lg shadow-md sm:max-w-xs md:max-w-none"
        />

        <div className="space-y-5">
          <header className="space-y-2">
            <h1 className="font-serif text-3xl font-bold leading-tight md:text-4xl">{book.title}</h1>
            <p className="text-charcoal/70">
              {authors.length > 0 && <span>by {authors.map((a) => a.name).join(', ')}</span>}
              {otherContributors.map((c) => (
                <span key={`${c.role}-${c.id}`}>
                  {' · '}
                  {ROLE_LABELS[c.role]}: {c.name}
                </span>
              ))}
            </p>
            {book.rating.reviewCount > 0 ? (
              <button type="button" onClick={showReviews} className="flex items-center gap-2 text-sm hover:text-accent">
                <StarRating rating={book.rating.avgRating} size={16} />
                <span className="font-semibold">{book.rating.avgRating.toFixed(1)}</span>
                <span className="text-charcoal/60 underline-offset-2 hover:underline">
                  {book.rating.reviewCount} {book.rating.reviewCount === 1 ? 'review' : 'reviews'}
                </span>
              </button>
            ) : (
              <p className="text-sm text-charcoal/50">No reviews yet</p>
            )}
          </header>

          <VariantSelector variants={book.variants} selectedId={variant.id} onSelect={selectVariant} />

          <PurchasePanel
            key={variant.id}
            variant={variant}
            onAddToCart={(v, quantity) => logAction('Add to cart:', v.sku, quantity)}
            onBuyNow={(v, quantity) => logAction('Buy now:', v.sku, quantity)}
            onToggleWishlist={() => logAction('Toggle wishlist:', book.id)}
            onReadSample={(v) => logAction('Read sample:', v.sku)}
          />
        </div>
      </div>

      <div ref={tabsRef} className="mt-10 scroll-mt-4">
        <DetailTabs
          activeId={activeTab}
          onChange={setActiveTab}
          tabs={[
            {
              id: 'description',
              label: 'Description',
              content: book.description ? (
                <p className="max-w-3xl whitespace-pre-line leading-relaxed">{book.description}</p>
              ) : (
                <p className="text-charcoal/50">No description available.</p>
              ),
            },
            { id: 'details', label: 'Details', content: <SpecsTab book={book} variant={variant} /> },
            {
              id: 'reviews',
              label: `Reviews (${book.rating.reviewCount})`,
              content: <ReviewsTab slug={book.slug} rating={book.rating} />,
            },
          ]}
        />
      </div>

      {related.data && (
        <>
          <RelatedBooks title="More by this author" books={related.data.sameAuthor} onAddToCart={handleAddRelatedToCart} />
          <RelatedBooks title="More in this category" books={related.data.sameCategory} onAddToCart={handleAddRelatedToCart} />
        </>
      )}
    </article>
  );
}

function BookDetailSkeleton() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading book">
      <div className="mb-6 h-4 w-64 rounded bg-charcoal/10" />
      <div className="grid gap-8 md:grid-cols-[18rem_1fr] lg:grid-cols-[22rem_1fr] lg:gap-12">
        <div className="mx-auto aspect-[2/3] w-full max-w-44 rounded-lg bg-charcoal/10 sm:max-w-xs md:max-w-none" />
        <div className="space-y-4">
          <div className="h-9 w-3/4 rounded bg-charcoal/10" />
          <div className="h-4 w-1/2 rounded bg-charcoal/10" />
          <div className="h-4 w-1/3 rounded bg-charcoal/10" />
          <div className="flex gap-2">
            <div className="h-16 w-28 rounded-lg bg-charcoal/10" />
            <div className="h-16 w-28 rounded-lg bg-charcoal/10" />
          </div>
          <div className="h-9 w-40 rounded bg-charcoal/10" />
          <div className="h-11 w-full max-w-md rounded bg-charcoal/10" />
        </div>
      </div>
    </div>
  );
}

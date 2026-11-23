import type { BookSummary } from '@/types/catalogue.types';
import { catalogueLink } from '@/features/catalogue/hooks/useCatalogueFilters';
import { useCatalogueMeta } from '@/features/catalogue/hooks/useCatalogueBooks';
import { useSearchBooksQuery } from '@/features/catalogue/services/catalogueApi';
import HeroSection from '@/features/home/components/HeroSection/HeroSection';
import ServicePerks from '@/features/home/components/ServicePerks/ServicePerks';
import BookShelf from '@/features/home/components/BookShelf/BookShelf';
import CategoryGrid from '@/features/home/components/CategoryGrid/CategoryGrid';

type CatalogueView = ReturnType<typeof catalogueLink>;

// Each shelf is page 1 of a catalogue view. The query comes from catalogueLink(), so it is exactly
// what the catalogue builds for "View all": both pages read the same RTK Query cache entry.
const SHELVES = {
  bestsellers: catalogueLink({ sort: 'bestselling' }),
  newArrivals: catalogueLink({ sort: 'newest' }),
  discounts: catalogueLink({ sort: 'discount', onSaleOnly: true }),
  topRated: catalogueLink({ sort: 'rating' }),
} satisfies Record<string, CatalogueView>;

// Placeholder until the cart exists.
const handleAddToCart = (book: BookSummary) => console.log('Add to cart:', book.id, book.title);

function CatalogueShelf({ title, shelf }: { title: string; shelf: CatalogueView }) {
  const { data, isLoading, error, refetch } = useSearchBooksQuery(shelf.query);
  return (
    <BookShelf
      title={title}
      books={data?.content ?? []}
      loading={isLoading}
      error={error ? (error.message ?? 'Failed to load books') : null}
      onRetry={() => void refetch()}
      viewAllTo={shelf.to}
      onAddToCart={handleAddToCart}
    />
  );
}

export default function Home() {
  // Same cache entry as the Bestsellers shelf below: one request serves both.
  const { data: bestsellers } = useSearchBooksQuery(SHELVES.bestsellers.query);
  const { categories } = useCatalogueMeta();

  return (
    <div className="space-y-12">
      <HeroSection featured={bestsellers?.content ?? []} />
      <ServicePerks />
      <CatalogueShelf title="Bestsellers" shelf={SHELVES.bestsellers} />
      <CategoryGrid categories={categories} />
      <CatalogueShelf title="New arrivals" shelf={SHELVES.newArrivals} />
      <CatalogueShelf title="Biggest discounts" shelf={SHELVES.discounts} />
      <CatalogueShelf title="Top rated" shelf={SHELVES.topRated} />
    </div>
  );
}

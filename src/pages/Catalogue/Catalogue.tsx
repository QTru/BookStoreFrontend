import { useCallback, useRef, useState } from 'react';
import Pagination from '@/components/common/Pagination/Pagination';
import type { BookSummary } from '@/types/catalogue.types';
import { useCatalogueFilters } from '@/features/catalogue/hooks/useCatalogueFilters';
import { useCatalogueBooks, useCatalogueMeta } from '@/features/catalogue/hooks/useCatalogueBooks';
import FilterSidebar from '@/features/catalogue/components/FilterSidebar/FilterSidebar';
import FilterDrawer from '@/features/catalogue/components/FilterDrawer/FilterDrawer';
import ResultsToolbar from '@/features/catalogue/components/ResultsToolbar/ResultsToolbar';
import ActiveFilterChips from '@/features/catalogue/components/ActiveFilterChips/ActiveFilterChips';
import BookGrid from '@/features/catalogue/components/BookGrid/BookGrid';

export default function Catalogue() {
  const { query, updateFilters, setPage, clearFilters, activeFilterCount } = useCatalogueFilters();
  const { data, loading, error, retry } = useCatalogueBooks(query);
  const { categories, facets, retry: retryMeta } = useCatalogueMeta();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const handlePageChange = (page: number) => {
    setPage(page);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Placeholder until the cart exists.
  const handleAddToCart = (book: BookSummary) => console.log('Add to cart:', book.id, book.title);

  const sidebar = (
    <FilterSidebar query={query} categories={categories} facets={facets} onFilterChange={updateFilters} />
  );

  return (
    <section>
      <header className="mb-6">
        <h1 className="font-serif text-3xl font-bold">Catalogue</h1>
        <p className="mt-1 text-charcoal/70">
          {query.q ? `Results for “${query.q}”` : 'Browse every title in the store.'}
        </p>
      </header>

      <div className="flex gap-8">
        <aside aria-label="Filters" className="hidden w-64 shrink-0 lg:block">
          {/* -ml-1 pl-1: overflow clips at the padding edge, so leave room for the checkbox borders. */}
          <div className="sticky top-4 -ml-1 max-h-[calc(100vh-2rem)] overflow-y-auto pl-1 pr-2">
            <h2 className="font-serif text-xl font-bold">Filters</h2>
            {sidebar}
          </div>
        </aside>

        <FilterDrawer open={drawerOpen} onClose={closeDrawer} resultCount={data?.totalElements ?? null}>
          {sidebar}
        </FilterDrawer>

        <div ref={resultsRef} className="min-w-0 flex-1 scroll-mt-4 space-y-4">
          <ResultsToolbar
            totalElements={data?.totalElements ?? null}
            sort={query.sort}
            size={query.size}
            activeFilterCount={activeFilterCount}
            onSortChange={(sort) => updateFilters({ sort })}
            onSizeChange={(size) => updateFilters({ size })}
            onOpenFilters={() => setDrawerOpen(true)}
          />

          <ActiveFilterChips
            query={query}
            categories={categories}
            facets={facets}
            onFilterChange={updateFilters}
            onClearAll={clearFilters}
          />

          {error ? (
            <div role="alert" className="flex flex-wrap items-center gap-3 rounded-md bg-red-50 p-4 text-sm text-red-700">
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => {
                  retry();
                  retryMeta();
                }}
                className="rounded-md bg-red-700 px-3 py-1.5 font-semibold text-white hover:opacity-90"
              >
                Try again
              </button>
            </div>
          ) : (
            <BookGrid
              books={data?.content ?? null}
              loading={loading}
              skeletonCount={query.size}
              hasFilters={activeFilterCount > 0}
              pageOutOfRange={!!data && data.content.length === 0 && data.totalElements > 0}
              onFirstPage={() => setPage(1)}
              onAddToCart={handleAddToCart}
              onClearFilters={clearFilters}
            />
          )}

          {data && (
            <div className="pt-4">
              <Pagination page={data.number + 1} totalPages={data.totalPages} onPageChange={handlePageChange} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

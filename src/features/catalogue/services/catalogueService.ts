import { apiGet } from '@/services/api';
import type { BookSummary, CatalogueFilters, CatalogueQuery, Page } from '@/types/catalogue.types';

// Backend: BookStoreBackend controllers/CatalogueController.java

/** Categories, publishers, authors and languages for the filter sidebar. */
export function getCatalogueFilters(signal?: AbortSignal): Promise<CatalogueFilters> {
  return apiGet<CatalogueFilters>('/api/catalogue/filters', undefined, signal);
}

/** One page of books. The URL uses 1-based pages; the API is 0-based like Spring. */
export function searchBooks(query: CatalogueQuery, signal?: AbortSignal): Promise<Page<BookSummary>> {
  return apiGet<Page<BookSummary>>(
    '/api/catalogue/books',
    {
      q: query.q.trim(),
      categoryIds: query.categoryIds,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      formats: query.formats,
      publisherIds: query.publisherIds,
      authorIds: query.authorIds,
      inStock: query.inStockOnly,
      language: query.language,
      sort: query.sort,
      page: query.page - 1,
      size: query.size,
    },
    signal,
  );
}

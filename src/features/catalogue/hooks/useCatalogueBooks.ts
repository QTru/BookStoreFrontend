import { CATALOGUE_POLL_MS } from '@/config/env';
import type { CatalogueFacets, CatalogueQuery, CategoryOption } from '@/types/catalogue.types';
import { useGetCatalogueFiltersQuery, useSearchBooksQuery } from '../services/catalogueApi';

/**
 * Current page of books, cached by RTK Query per query. Refreshes on window focus,
 * on reconnect and every CATALOGUE_POLL_MS while the tab is visible.
 */
export function useCatalogueBooks(query: CatalogueQuery) {
  const { data, currentData, isFetching, error, refetch } = useSearchBooksQuery(query, {
    pollingInterval: CATALOGUE_POLL_MS,
    skipPollingIfUnfocused: true,
  });

  return {
    // `data` keeps the previous page on screen while the next one loads.
    data: data ?? null,
    // Skeleton only when the query changed; background refreshes stay silent.
    loading: isFetching && currentData === undefined,
    error: error ? (error.message ?? 'Failed to load books') : null,
    retry: () => void refetch(),
  };
}

const NO_CATEGORIES: CategoryOption[] = [];
const NO_FACETS: CatalogueFacets = { publishers: [], authors: [], languages: [] };

/** Categories and filter options (publishers, authors, languages); cached for an hour. */
export function useCatalogueMeta() {
  const { data, isError, refetch } = useGetCatalogueFiltersQuery();

  return {
    categories: data?.categories ?? NO_CATEGORIES,
    facets: data ?? NO_FACETS,
    // Only reload when the load failed (nothing to show yet).
    retry: () => {
      if (isError) void refetch();
    },
  };
}

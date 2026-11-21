import { useEffect, useState } from 'react';
import type { BookSummary, CatalogueFacets, CatalogueQuery, Category, Page } from '@/types/catalogue.types';
import { getCatalogueFilters, searchBooks } from '../services/catalogueService';

interface BooksResult {
  key: string;
  data: Page<BookSummary> | null;
  error: string | null;
}

const errorMessage = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);
const isAbort = (error: unknown) => error instanceof DOMException && error.name === 'AbortError';

/**
 * Fetches the current page. A newer query aborts the older request, so stale
 * responses never overwrite fresh ones. Call retry() to send the same query again.
 */
export function useCatalogueBooks(query: CatalogueQuery) {
  const [attempt, setAttempt] = useState(0);
  const key = `${JSON.stringify(query)}#${attempt}`;
  const [result, setResult] = useState<BooksResult | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const [queryJson] = key.split('#');
    searchBooks(JSON.parse(queryJson) as CatalogueQuery, controller.signal)
      .then((data) => setResult({ key, data, error: null }))
      .catch((error: unknown) => {
        if (!isAbort(error)) setResult({ key, data: null, error: errorMessage(error, 'Failed to load books') });
      });
    return () => controller.abort();
  }, [key]);

  return {
    // Keep showing the previous page while the next one loads.
    data: result?.data ?? null,
    loading: result?.key !== key,
    error: result?.key === key ? result.error : null,
    retry: () => setAttempt((n) => n + 1),
  };
}

/** Categories and filter options (publishers, authors, languages), loaded once; retry() reloads them. */
export function useCatalogueMeta() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [facets, setFacets] = useState<CatalogueFacets>({ publishers: [], authors: [], languages: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getCatalogueFilters(controller.signal)
      .then(({ categories: loadedCategories, ...loadedFacets }) => {
        setCategories(loadedCategories);
        setFacets(loadedFacets);
      })
      .catch((error: unknown) => {
        // The book list shows its own error; the sidebar just stays empty.
        if (!isAbort(error)) console.error('Failed to load catalogue filters', error);
      });
    return () => controller.abort();
  }, [attempt]);

  return {
    categories,
    facets,
    // Only reload when the first load failed (nothing to show yet).
    retry: () => {
      if (categories.length === 0) setAttempt((n) => n + 1);
    },
  };
}

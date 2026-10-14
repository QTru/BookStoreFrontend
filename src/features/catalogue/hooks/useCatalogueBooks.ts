import { useEffect, useState } from 'react';
import type { BookSummary, CatalogueFacets, CatalogueQuery, Category, Page } from '@/types/catalogue.types';
import { getCategories, getFacets, searchBooks } from '../services/catalogueService';

interface BooksResult {
  key: string;
  data: Page<BookSummary> | null;
  error: string | null;
}

/** Fetches the current page; stale responses (from an older query) are ignored. */
export function useCatalogueBooks(query: CatalogueQuery) {
  const key = JSON.stringify(query);
  const [result, setResult] = useState<BooksResult | null>(null);

  useEffect(() => {
    let cancelled = false;
    searchBooks(JSON.parse(key) as CatalogueQuery)
      .then((data) => !cancelled && setResult({ key, data, error: null }))
      .catch((error: unknown) =>
        !cancelled && setResult({ key, data: null, error: error instanceof Error ? error.message : 'Failed to load books' }),
      );
    return () => {
      cancelled = true;
    };
  }, [key]);

  return {
    // Keep showing the previous page while the next one loads.
    data: result?.data ?? null,
    loading: result?.key !== key,
    error: result?.key === key ? result.error : null,
  };
}

/** Categories and filter options (publishers, authors, languages), loaded once. */
export function useCatalogueMeta() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [facets, setFacets] = useState<CatalogueFacets>({ publishers: [], authors: [], languages: [] });

  useEffect(() => {
    let cancelled = false;
    Promise.all([getCategories(), getFacets()]).then(([loadedCategories, loadedFacets]) => {
      if (cancelled) return;
      setCategories(loadedCategories);
      setFacets(loadedFacets);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { categories, facets };
}

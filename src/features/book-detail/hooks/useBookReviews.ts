import { useCallback, useEffect, useState } from 'react';
import type { Review } from '@/types/bookDetail.types';
import { getBookReviews } from '../services/bookDetailService';

export const REVIEW_PAGE_SIZE = 5;

interface ReviewState {
  slug: string;
  items: Review[];
  /** Last loaded page (0-based). */
  page: number;
  totalElements: number;
  loadingMore: boolean;
  error: string | null;
}

const errorText = (error: unknown) => (error instanceof Error ? error.message : 'Failed to load reviews');

/** First page loads with the book; loadMore() appends the next page ("Show more"). */
export function useBookReviews(slug: string) {
  const [state, setState] = useState<ReviewState | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getBookReviews(slug, 0, REVIEW_PAGE_SIZE, controller.signal)
      .then((page) =>
        setState({ slug, items: page.content, page: 0, totalElements: page.totalElements, loadingMore: false, error: null }),
      )
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setState({ slug, items: [], page: -1, totalElements: 0, loadingMore: false, error: errorText(error) });
      });
    return () => controller.abort();
  }, [slug]);

  // State from a previous book is ignored until the new book's first page arrives.
  const current = state?.slug === slug ? state : null;

  const loadMore = useCallback(() => {
    if (!current || current.loadingMore) return;
    const nextPage = current.page + 1;
    setState({ ...current, loadingMore: true, error: null });
    getBookReviews(slug, nextPage, REVIEW_PAGE_SIZE)
      .then((page) =>
        setState((prev) =>
          prev && prev.slug === slug
            ? { ...prev, items: [...prev.items, ...page.content], page: nextPage, totalElements: page.totalElements, loadingMore: false }
            : prev,
        ),
      )
      .catch((error: unknown) =>
        setState((prev) => (prev && prev.slug === slug ? { ...prev, loadingMore: false, error: errorText(error) } : prev)),
      );
  }, [current, slug]);

  return {
    reviews: current?.items ?? [],
    loading: current === null,
    loadingMore: current?.loadingMore ?? false,
    hasMore: current !== null && current.items.length < current.totalElements,
    error: current?.error ?? null,
    loadMore,
  };
}

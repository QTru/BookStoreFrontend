import { useCallback } from 'react';
import { track } from '../tracker';

const VISIBLE_RATIO = 0.5;
const VISIBLE_MS = 1000;

/**
 * A ref for a book card: reports one IMPRESSION once at least half of it has stayed on screen for a second.
 * An impression without a click is what tells the recommender that a book was passed over.
 */
export function useImpression<T extends HTMLElement>(
  bookId: number,
  surface: string,
  position: number | undefined,
  requestId?: string,
) {
  return useCallback(
    (element: T | null) => {
      if (!element || typeof IntersectionObserver === 'undefined') return;
      let timer: number | undefined;
      const observer = new IntersectionObserver(
        ([entry]) => {
          window.clearTimeout(timer);
          if (!entry.isIntersecting) return;
          timer = window.setTimeout(() => {
            track({ type: 'IMPRESSION', bookId, surface, position, requestId });
            observer.disconnect();
          }, VISIBLE_MS);
        },
        { threshold: VISIBLE_RATIO },
      );
      observer.observe(element);
      return () => {
        window.clearTimeout(timer);
        observer.disconnect();
      };
    },
    [bookId, surface, position, requestId],
  );
}

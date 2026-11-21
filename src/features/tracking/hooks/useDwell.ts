import { useEffect } from 'react';
import { track } from '../tracker';

const MIN_DWELL_MS = 1000;

/**
 * Time spent on a book page, counted only while the tab is visible, with how far down the page the reader got.
 * Reported once as VIEW when the page is left (another book, another page, or the tab is closed).
 */
export function useDwell(bookId: number) {
  useEffect(() => {
    let visibleSince: number | null = document.visibilityState === 'visible' ? performance.now() : null;
    let total = 0;
    let maxScroll = 0;
    let reported = false;

    const stopClock = () => {
      if (visibleSince !== null) {
        total += performance.now() - visibleSince;
        visibleSince = null;
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') stopClock();
      else if (visibleSince === null) visibleSince = performance.now();
    };
    const onScroll = () => {
      const page = document.documentElement;
      const scrollable = page.scrollHeight - page.clientHeight;
      if (scrollable > 0)
        maxScroll = Math.max(maxScroll, Math.min(100, Math.round((page.scrollTop / scrollable) * 100)));
    };
    const report = () => {
      if (reported) return;
      reported = true;
      stopClock();
      if (total >= MIN_DWELL_MS) {
        track({
          type: 'VIEW',
          bookId,
          surface: 'book',
          props: { dwellMs: Math.round(total), maxScrollPct: maxScroll },
        });
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', report);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', report);
      report();
    };
  }, [bookId]);
}

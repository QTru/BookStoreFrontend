import { useCallback, useEffect, useRef } from 'react';
import { track } from '../tracker';

const MIN_READING_SECONDS = 5;

/**
 * One reading session in the e-book reader: seconds spent with the tab visible, and the part of the book covered
 * (from the first page seen to the furthest one). Reported once as READ when the reader is left or the tab closed.
 * Returns the function the reader calls on every page change.
 */
export function useReadingSession(variantId: number, sample: boolean) {
  const pages = useRef<{ from: number; to: number; total: number } | null>(null);

  useEffect(() => {
    let visibleSince: number | null = document.visibilityState === 'visible' ? performance.now() : null;
    let total = 0;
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
    const report = () => {
      if (reported) return;
      reported = true;
      stopClock();
      const seconds = Math.round(total / 1000);
      const covered = pages.current;
      if (seconds < MIN_READING_SECONDS) return;
      const pct = (page: number) => (covered ? Math.round((page / covered.total) * 100) : 0);
      track({
        type: 'READ',
        surface: sample ? 'sample' : 'library',
        props: {
          variantId,
          seconds,
          fromPct: covered ? pct(covered.from) : 0,
          toPct: covered ? pct(covered.to) : 0,
          ...(sample ? { sample: true } : {}),
        },
      });
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', report);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', report);
      report();
    };
  }, [variantId, sample]);

  return useCallback((page: number, total: number) => {
    const covered = pages.current;
    pages.current = covered
      ? { from: covered.from, to: Math.max(covered.to, page), total }
      : { from: page, to: page, total };
  }, []);
}

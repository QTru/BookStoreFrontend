import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, BookX, Loader2 } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { selectToken, selectUser } from '@/features/auth/authSlice';
import PdfReader from '@/features/library/components/PdfReader/PdfReader';
import { useGetLibraryQuery, useSaveReadingProgressMutation } from '@/features/library/services/libraryApi';
import { fetchFile, libraryContentPath, samplePath } from '@/features/library/services/libraryFiles';
import { toQueryError } from '@/services/axiosBaseQuery';
import { useReadingSession } from '@/features/tracking';

const SAVE_DELAY_MS = 1500;

/** What the sample page is told about the book it came from (router state), to name it and link back. */
interface SampleState {
  title?: string;
  slug?: string;
}

/**
 * The web reader. "library": the signed-in customer's own copy (route behind ProtectedRoute), which
 * remembers where they stopped. "sample": the free sample, open to everyone, never saved as reading.
 */
export default function Reader({ mode }: { mode: 'library' | 'sample' }) {
  const variantId = Number(useParams().variantId);
  const sample = mode === 'sample';
  const token = useAppSelector(selectToken);
  const user = useAppSelector(selectUser);
  const state = (useLocation().state ?? {}) as SampleState;

  // The library entry names the book and says where to reopen it.
  const { data: library, isLoading: libraryLoading } = useGetLibraryQuery(user?.id ?? 0, { skip: sample || !user });
  const item = library?.find((i) => i.variantId === variantId);

  const [data, setData] = useState<ArrayBuffer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveProgress] = useSaveReadingProgressMutation();
  const noteReadingPage = useReadingSession(variantId, sample);

  // Fetch the file. A sample needs no token.
  useEffect(() => {
    if (!Number.isInteger(variantId)) return;
    let cancelled = false;
    fetchFile(sample ? samplePath(variantId) : libraryContentPath(variantId), sample ? null : token)
      .then((blob) => blob.arrayBuffer())
      .then((buffer) => {
        if (!cancelled) setData(buffer);
      })
      .catch((failure: unknown) => {
        if (!cancelled)
          setError(toQueryError(failure as Parameters<typeof toQueryError>[0])?.message ?? 'Could not load the book.');
      });
    return () => {
      cancelled = true;
    };
  }, [variantId, sample, token]);

  // Where the reader is, saved a moment after the last page change and when leaving.
  const latest = useRef<{ page: number; total: number } | null>(null);
  const saved = useRef<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    const current = latest.current;
    if (sample || !current || saved.current === current.page) return;
    saved.current = current.page;
    void saveProgress({
      variantId,
      percent: Math.round((current.page / current.total) * 10000) / 100,
      position: String(current.page),
    });
  }, [sample, saveProgress, variantId]);
  const onPageChange = useCallback(
    (page: number, total: number) => {
      noteReadingPage(page, total);
      latest.current = { page, total };
      if (saved.current === null) saved.current = page; // opening is not reading
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, SAVE_DELAY_MS);
    },
    [flush, noteReadingPage],
  );
  useEffect(() => flush, [flush]);

  const title = sample ? (state.title ?? 'Sample') : (item?.title ?? 'Reading');
  useEffect(() => {
    document.title = `${title} · BookStore`;
  }, [title]);

  const backTo = sample ? (state.slug ? `/books/${state.slug}` : '/catalogue') : '/account/library';
  const backLabel = sample ? 'Back to the book' : 'My library';
  const waitingForLibrary = !sample && libraryLoading;

  return (
    <div className="mx-auto max-w-5xl">
      <Link to={backTo} className="inline-flex items-center gap-1 text-sm text-charcoal/60 hover:text-accent">
        <ArrowLeft size={16} /> {backLabel}
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-2xl font-bold sm:text-3xl">{title}</h1>
        {sample && (
          <span className="rounded bg-accent px-2 py-0.5 text-xs font-bold uppercase text-white">Free sample</span>
        )}
      </div>
      {sample && state.slug && (
        <p className="mt-1 text-sm text-charcoal/70">
          Enjoying it?{' '}
          <Link to={`/books/${state.slug}`} className="font-semibold text-accent hover:underline">
            Get the full book
          </Link>
        </p>
      )}

      <div className="mt-5">
        {error ? (
          <div className="flex flex-col items-center gap-3 rounded-lg bg-white px-4 py-12 text-center ring-1 ring-charcoal/10">
            <BookX size={40} className="text-charcoal/30" />
            <p role="alert" className="font-semibold">
              {error}
            </p>
            <Link
              to={backTo}
              className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              {backLabel}
            </Link>
          </div>
        ) : data === null || waitingForLibrary ? (
          <div
            className="flex h-72 items-center justify-center rounded-lg bg-white ring-1 ring-charcoal/10"
            aria-busy="true"
          >
            <Loader2 className="animate-spin text-accent" aria-label="Loading the book" />
          </div>
        ) : (
          <PdfReader
            data={data}
            initialPage={sample ? 1 : Number(item?.lastPosition) || 1}
            onPageChange={onPageChange}
          />
        )}
      </div>
    </div>
  );
}

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, BookOpenText, Headphones } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { selectUser } from '@/features/auth/authSlice';
import BookCover from '@/components/common/BookCover/BookCover';
import DownloadButton from '@/features/library/components/DownloadButton/DownloadButton';
import { useGetLibraryQuery } from '@/features/library/services/libraryApi';
import { formatFileSize } from '@/features/book-detail/bookDetailLabels';
import type { LibraryItem } from '@/types/library.types';

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** My library (behind ProtectedRoute): the e-books and audiobooks the customer owns. */
export default function Library() {
  const user = useAppSelector(selectUser)!;
  const { data, isLoading, error, refetch } = useGetLibraryQuery(user.id);

  useEffect(() => {
    document.title = 'My library · BookStore';
  }, []);

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/account" className="inline-flex items-center gap-1 text-sm text-charcoal/60 hover:text-accent">
        <ArrowLeft size={16} /> My account
      </Link>
      <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">My library</h1>

      <div className="mt-5">
        {isLoading ? (
          <ul className="space-y-4">
            {[0, 1, 2].map((i) => (
              <li key={i} className="h-40 animate-pulse rounded-lg bg-charcoal/10" />
            ))}
          </ul>
        ) : error ? (
          <div role="alert" className="flex items-center gap-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
            <span className="flex-1">{error.message}</span>
            <button type="button" onClick={() => void refetch()} className="font-semibold underline">
              Try again
            </button>
          </div>
        ) : !data || data.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-lg bg-white px-4 py-12 text-center ring-1 ring-charcoal/10">
            <BookOpen size={40} className="text-forest/40" />
            <p className="font-semibold">Your library is empty</p>
            <p className="text-sm text-charcoal/60">E-books and audiobooks you buy show up here once they are paid.</p>
            <Link
              to="/catalogue"
              className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Browse books
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {data.map((item) => (
              <LibraryCard key={item.variantId} item={item} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function LibraryCard({ item }: { item: LibraryItem }) {
  const audio = item.formatType === 'AUDIOBOOK';
  const percent = Math.round(item.progressPercent);
  return (
    <li className="flex gap-4 rounded-lg bg-white p-4 shadow-sm ring-1 ring-charcoal/10">
      <Link to={`/books/${item.slug}`} className="w-20 shrink-0 sm:w-24" aria-label={item.title}>
        <BookCover src={item.coverImageUrl} title={item.title} iconSize={24} className="rounded" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div>
          <h2 className="font-serif text-lg font-bold leading-snug">
            <Link to={`/books/${item.slug}`} className="hover:text-accent">
              {item.title}
            </Link>
          </h2>
          <p className="text-sm text-charcoal/60">
            {audio ? 'Audiobook' : 'E-book'} · {item.fileFormat}
            {item.fileSizeBytes ? ` · ${formatFileSize(item.fileSizeBytes)}` : ''} · Added{' '}
            {dateFormat.format(new Date(item.grantedAt))}
          </p>
        </div>

        {item.canReadOnline && (
          <div>
            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Reading progress"
              className="h-1.5 overflow-hidden rounded-full bg-charcoal/10"
            >
              <div className="h-full rounded-full bg-forest" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-1 text-xs text-charcoal/60">
              {item.lastReadAt ? `${percent}% read · page ${item.lastPosition ?? 1}` : 'Not started yet'}
            </p>
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-2">
          {item.canReadOnline ? (
            <Link
              to={`/read/${item.variantId}`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 text-sm font-semibold text-paper hover:opacity-90"
            >
              <BookOpenText size={16} /> {item.lastReadAt ? 'Continue reading' : 'Read online'}
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 text-sm text-charcoal/50">
              {audio && <Headphones size={16} />}
              Online {audio ? 'listening' : 'reading'} is not available for this format yet
            </span>
          )}
          {item.allowDownload ? (
            <DownloadButton item={item} />
          ) : (
            item.canReadOnline && <span className="text-xs text-charcoal/50">Read online only</span>
          )}
          {item.downloaded && (
            <span className="rounded bg-charcoal/5 px-2 py-0.5 text-xs text-charcoal/60">Downloaded</span>
          )}
        </div>
      </div>
    </li>
  );
}

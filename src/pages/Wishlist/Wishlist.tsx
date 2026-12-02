import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectUser } from '@/features/auth/authSlice';
import Pagination from '@/components/common/Pagination/Pagination';
import BookCard from '@/features/catalogue/components/BookCard/BookCard';
import BookCardSkeleton from '@/features/catalogue/components/BookCard/BookCardSkeleton';
import { useGetWishlistQuery, useSetWishlistedMutation } from '@/features/wishlist/services/wishlistApi';
import { showToast } from '@/store/slices/toastSlice';

const gridClass = 'grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4';

/** My wishlist (behind ProtectedRoute): the saved books as cards, newest first. The page lives in the URL. */
export default function Wishlist() {
  const user = useAppSelector(selectUser)!;
  const dispatch = useAppDispatch();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const { data, isFetching, isLoading, error, refetch } = useGetWishlistQuery({ accountId: user.id, page: page - 1 });
  const [setWishlisted, { isLoading: removing }] = useSetWishlistedMutation();

  useEffect(() => {
    document.title = 'My wishlist · BookStore';
  }, []);

  // Removing the last book of a page leaves it empty: go back one page.
  useEffect(() => {
    if (data && data.content.length === 0 && page > 1)
      setParams(data.totalPages > 1 ? { page: String(data.totalPages) } : {});
  }, [data, page, setParams]);

  const goToPage = (next: number) => {
    setParams(next > 1 ? { page: String(next) } : {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (bookId: number, title: string) => {
    try {
      await setWishlisted({ bookId, wishlisted: false }).unwrap();
      dispatch(showToast({ message: `Removed "${title}" from your wishlist` }));
    } catch {
      dispatch(showToast({ message: 'Could not update your wishlist', tone: 'warning' }));
    }
  };

  return (
    <div>
      <Link to="/account" className="inline-flex items-center gap-1 text-sm text-charcoal/60 hover:text-accent">
        <ArrowLeft size={16} /> My account
      </Link>
      <div className="mt-2 flex items-baseline gap-3">
        <h1 className="font-serif text-2xl font-bold sm:text-3xl">My wishlist</h1>
        {data && data.totalElements > 0 && (
          <span className="text-sm text-charcoal/60">
            {data.totalElements} {data.totalElements === 1 ? 'book' : 'books'}
          </span>
        )}
      </div>

      <div className="mt-5" aria-busy={isFetching}>
        {isLoading ? (
          <div className={gridClass}>
            {Array.from({ length: 4 }, (_, i) => (
              <BookCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex items-center gap-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
            <span className="flex-1">{error.message}</span>
            <button type="button" onClick={() => void refetch()} className="font-semibold underline">
              Try again
            </button>
          </div>
        ) : !data || data.content.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-lg bg-white px-4 py-12 text-center ring-1 ring-charcoal/10">
            <Heart size={40} className="text-forest/40" />
            <p className="font-semibold">Your wishlist is empty</p>
            <p className="text-sm text-charcoal/60">Press the heart on a book to save it here.</p>
            <Link
              to="/catalogue"
              className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Browse books
            </Link>
          </div>
        ) : (
          <>
            <ul className={`${gridClass} transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
              {data.content.map((book, index) => (
                <li key={book.id} className="relative">
                  <BookCard book={book} surface="wishlist" position={index} />
                  <button
                    type="button"
                    onClick={() => void remove(book.id, book.title)}
                    disabled={removing}
                    aria-label={`Remove ${book.title} from wishlist`}
                    className="absolute right-2 top-2 z-20 flex size-8 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white disabled:opacity-60"
                  >
                    <Heart size={16} className="fill-accent text-accent" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Pagination page={page} totalPages={data.totalPages} onPageChange={goToPage} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

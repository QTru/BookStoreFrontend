import { BadgeCheck, MessageSquare, PenLine } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { useRequireAuth } from '@/features/auth/hooks/useRequireAuth';
import StarRating from '@/components/common/StarRating/StarRating';
import type { RatingSummary } from '@/types/bookDetail.types';
import { useBookReviews } from '../../hooks/useBookReviews';

interface ReviewsTabProps {
  slug: string;
  rating: RatingSummary;
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function RatingSummaryPanel({ rating }: { rating: RatingSummary }) {
  return (
    <div className="space-y-3">
      <div className="flex items-end gap-3">
        <span className="font-serif text-5xl font-bold">{rating.avgRating.toFixed(1)}</span>
        <div className="pb-1">
          <StarRating rating={rating.avgRating} size={18} />
          <p className="mt-1 text-sm text-charcoal/60">
            {rating.reviewCount} {rating.reviewCount === 1 ? 'review' : 'reviews'}
          </p>
        </div>
      </div>
      <ul className="space-y-1.5" aria-label="Rating breakdown">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = rating.countsByStar[String(star)] ?? 0;
          const percent = rating.reviewCount === 0 ? 0 : (count / rating.reviewCount) * 100;
          return (
            <li key={star} className="flex items-center gap-2 text-sm">
              <span className="w-12 shrink-0 text-charcoal/60">{star} star</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-charcoal/10">
                <div className="h-full rounded-full bg-amber-500" style={{ width: `${percent}%` }} />
              </div>
              <span className="w-6 shrink-0 text-right text-charcoal/60">{count}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Reviews need an account: guests are sent to log in and come back here. */
function WriteReviewButton() {
  const requireAuth = useRequireAuth();
  const dispatch = useAppDispatch();
  return (
    <button
      type="button"
      onClick={() => {
        if (requireAuth()) dispatch(showToast({ message: 'Writing reviews is coming soon.' }));
      }}
      className="flex items-center gap-2 rounded-md border border-forest px-4 py-2 text-sm font-semibold text-forest hover:bg-forest hover:text-paper"
    >
      <PenLine size={16} /> Write a review
    </button>
  );
}

export default function ReviewsTab({ slug, rating }: ReviewsTabProps) {
  const { reviews, loading, loadingMore, hasMore, error, loadMore } = useBookReviews(slug);

  if (rating.reviewCount === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center text-charcoal/60">
        <MessageSquare size={32} className="text-charcoal/30" />
        <p className="font-semibold text-charcoal">No reviews yet</p>
        <p className="text-sm">Be the first to share your thoughts after reading this book.</p>
        <div className="mt-2">
          <WriteReviewButton />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 md:grid-cols-[16rem_1fr]">
      <div className="space-y-4">
        <RatingSummaryPanel rating={rating} />
        <WriteReviewButton />
      </div>

      <div>
        {loading ? (
          <div className="space-y-4" aria-hidden="true">
            {[0, 1].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-md bg-charcoal/5" />
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-charcoal/10">
            {reviews.map((review) => (
              <li key={review.id} className="py-4 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold">{review.reviewerName}</span>
                  {review.verifiedPurchase && (
                    <span className="flex items-center gap-1 text-xs text-emerald-700">
                      <BadgeCheck size={14} /> Verified purchase
                    </span>
                  )}
                  <span className="text-xs text-charcoal/50">{dateFormatter.format(new Date(review.createdAt))}</span>
                </div>
                <div className="mt-1">
                  <StarRating rating={review.rating} />
                </div>
                {review.comment && <p className="mt-2 text-sm leading-relaxed">{review.comment}</p>}
              </li>
            ))}
          </ul>
        )}

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {hasMore && (
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="mt-4 rounded-md border border-charcoal/20 bg-white px-4 py-2 text-sm font-semibold hover:border-forest disabled:opacity-50"
          >
            {loadingMore ? 'Loading…' : 'Show more reviews'}
          </button>
        )}
      </div>
    </div>
  );
}

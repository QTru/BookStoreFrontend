import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: number;
}

export default function StarRating({ rating, reviewCount, size = 14 }: StarRatingProps) {
  return (
    <div className="flex items-center gap-1 text-xs text-charcoal/60">
      <div className="relative flex" role="img" aria-label={`Rated ${rating} out of 5`}>
        <div className="flex text-charcoal/20">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
          ))}
        </div>
        {/* Filled stars clipped to the rating, so 4.3 shows a partial star. */}
        <div className="absolute inset-0 flex overflow-hidden text-amber-500" style={{ width: `${(rating / 5) * 100}%` }}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={size} fill="currentColor" strokeWidth={0} className="shrink-0" />
          ))}
        </div>
      </div>
      {reviewCount !== undefined && <span>({reviewCount})</span>}
    </div>
  );
}

import { useState, type ReactNode } from 'react';
import { BookOpen } from 'lucide-react';

interface BookCoverProps {
  src: string | null;
  title: string;
  /** Extra classes for the image (e.g. hover zoom inside a card). */
  imageClassName?: string;
  iconSize?: number;
  /** Overlays such as a discount badge. */
  children?: ReactNode;
  className?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * 2:3 book cover. The placeholder (icon + title) stays underneath until the image has
 * actually loaded, so missing, broken or very slow cover URLs never show an empty box.
 */
export default function BookCover({
  src,
  title,
  imageClassName = '',
  iconSize = 40,
  children,
  className = '',
  loading = 'lazy',
}: BookCoverProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative aspect-[2/3] overflow-hidden bg-forest/5 ${className}`}>
      <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-forest/40">
        <BookOpen size={iconSize} />
        <span className="line-clamp-3 font-serif text-sm text-forest/60">{title}</span>
      </div>
      {src && !failed && (
        <img
          src={src}
          alt=""
          loading={loading}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 size-full object-cover transition ${loaded ? 'opacity-100' : 'opacity-0'} ${imageClassName}`}
        />
      )}
      {children}
    </div>
  );
}

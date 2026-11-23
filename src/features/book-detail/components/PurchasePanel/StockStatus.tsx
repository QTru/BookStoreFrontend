import type { Variant } from '@/types/bookDetail.types';
import { LOW_STOCK_THRESHOLD, isDigital } from '../../bookDetailLabels';

export default function StockStatus({ variant }: { variant: Variant }) {
  let dotClass = 'bg-emerald-500';
  let text: string;

  if (isDigital(variant)) {
    text = 'Digital – available instantly';
  } else if (!variant.inStock) {
    dotClass = 'bg-amber-500';
    text = 'Out of stock – available to pre-order, ships when restocked';
  } else if ((variant.availableQuantity ?? 0) <= LOW_STOCK_THRESHOLD) {
    dotClass = 'bg-amber-500';
    text = `Only ${variant.availableQuantity} left`;
  } else {
    text = `In stock (${variant.availableQuantity} available)`;
  }

  return (
    <p className="flex items-center gap-2 text-sm">
      <span className={`size-2.5 rounded-full ${dotClass}`} aria-hidden="true" />
      {text}
    </p>
  );
}

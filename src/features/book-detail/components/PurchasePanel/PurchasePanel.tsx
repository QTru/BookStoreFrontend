import { useState } from 'react';
import { BookOpenText, CalendarClock, Heart, ShoppingCart } from 'lucide-react';
import type { Variant } from '@/types/bookDetail.types';
import { formatCurrency } from '@/utils/formatCurrency';
import { MAX_PREORDER_QUANTITY, isDigital } from '../../bookDetailLabels';
import StockStatus from './StockStatus';
import QuantityStepper from './QuantityStepper';

interface PurchasePanelProps {
  variant: Variant;
  // Placeholders until cart / checkout / wishlist exist.
  onAddToCart: (variant: Variant, quantity: number) => void;
  onBuyNow: (variant: Variant, quantity: number) => void;
  onToggleWishlist: () => void;
  onReadSample: (variant: Variant) => void;
}

/** Price, stock and buy buttons for the selected edition. Remount (key) when the edition changes. */
export default function PurchasePanel({ variant, onAddToCart, onBuyNow, onToggleWishlist, onReadSample }: PurchasePanelProps) {
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const digital = isDigital(variant);
  // Out-of-stock physical editions are sold as pre-orders instead of being blocked.
  const preorder = !variant.inStock;
  const discountPercent =
    variant.salePrice < variant.coverPrice ? Math.round((1 - variant.salePrice / variant.coverPrice) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-3xl font-bold text-accent">{formatCurrency(variant.salePrice)}</span>
        {discountPercent > 0 && (
          <>
            <span className="text-charcoal/40 line-through">{formatCurrency(variant.coverPrice)}</span>
            <span className="rounded bg-accent px-1.5 py-0.5 text-xs font-bold text-white">-{discountPercent}%</span>
          </>
        )}
      </div>

      <StockStatus variant={variant} />

      <div className="flex flex-wrap items-center gap-3">
        {!digital && (
          <QuantityStepper
            value={quantity}
            max={preorder ? MAX_PREORDER_QUANTITY : (variant.availableQuantity ?? 1)}
            onChange={setQuantity}
          />
        )}
        <button
          type="button"
          onClick={() => onAddToCart(variant, quantity)}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-forest px-5 font-semibold text-paper hover:opacity-90 sm:flex-none"
        >
          {preorder ? <CalendarClock size={18} /> : <ShoppingCart size={18} />}
          {preorder ? 'Add to cart (Pre-order)' : 'Add to cart'}
        </button>
        <button
          type="button"
          onClick={() => onBuyNow(variant, quantity)}
          className="flex h-11 flex-1 items-center justify-center rounded-md bg-accent px-5 font-semibold text-white hover:opacity-90 sm:flex-none"
        >
          {preorder ? 'Pre-order now' : 'Buy now'}
        </button>
        <button
          type="button"
          onClick={() => {
            setWishlisted((prev) => !prev);
            onToggleWishlist();
          }}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="flex size-11 items-center justify-center rounded-md border border-charcoal/20 bg-white hover:border-accent hover:text-accent"
        >
          <Heart size={20} className={wishlisted ? 'fill-accent text-accent' : ''} />
        </button>
      </div>

      {digital && variant.hasSample && (
        <button
          type="button"
          onClick={() => onReadSample(variant)}
          className="flex items-center gap-2 text-sm font-semibold text-forest hover:text-accent"
        >
          <BookOpenText size={18} />
          {variant.formatType === 'AUDIOBOOK' ? 'Listen to a sample' : 'Read a sample'}
        </button>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpenText, Heart, ShoppingCart } from 'lucide-react';
import type { Variant } from '@/types/bookDetail.types';
import { formatCurrency } from '@/utils/formatCurrency';
import { useAppSelector } from '@/store/hooks';
import QuantityStepper from '@/components/common/QuantityStepper/QuantityStepper';
import { selectLineByVariant } from '@/features/cart/cartSlice';
import { isSoldOut, maxQuantity } from '@/features/cart/cartRules';
import { useAddToCart } from '@/features/cart/hooks/useAddToCart';
import { useRequireAuth } from '@/features/auth/hooks/useRequireAuth';
import { useWishlistToggle } from '@/features/wishlist/hooks/useWishlistToggle';
import { isDigital } from '../../bookDetailLabels';
import StockStatus from './StockStatus';

interface PurchasePanelProps {
  variant: Variant;
  bookId: number;
  slug: string;
  title: string;
  // Placeholder until the sample reader exists.
  onReadSample: (variant: Variant) => void;
}

/** Price, stock and buy buttons for the selected edition. Remount (key) when the edition changes. */
export default function PurchasePanel({ variant, bookId, slug, title, onReadSample }: PurchasePanelProps) {
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const requireAuth = useRequireAuth();
  const { wishlisted, toggle: toggleWishlist, isUpdating } = useWishlistToggle(bookId);
  const inCart = useAppSelector(selectLineByVariant(variant.id))?.quantity ?? 0;
  const digital = isDigital(variant);
  // Only in-stock copies are sold (no pre-orders): a sold-out edition cannot be added or bought.
  const soldOut = isSoldOut(variant);
  // What can still be added on top of the copies already in the cart.
  const remaining = Math.max(0, maxQuantity(variant) - inCart);
  const canAdd = remaining > 0;
  const addQuantity = Math.min(quantity, Math.max(1, remaining));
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
        {!digital && !soldOut && (
          <QuantityStepper value={addQuantity} max={Math.max(1, remaining)} onChange={setQuantity} disabled={!canAdd} />
        )}
        <button
          type="button"
          onClick={() => addToCart(variant, slug, title, addQuantity)}
          disabled={!canAdd}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-forest px-5 font-semibold text-paper hover:opacity-90 disabled:cursor-not-allowed disabled:bg-charcoal/20 disabled:text-charcoal/50 sm:flex-none"
        >
          <ShoppingCart size={18} />
          {soldOut ? 'Out of stock' : 'Add to cart'}
        </button>
        <button
          type="button"
          // Adds what can still be added (nothing when the cart already has the max), then opens the cart.
          // Guests keep the item in their cart and log in first, coming back to the cart afterwards.
          onClick={() => {
            if (canAdd) addToCart(variant, slug, title, addQuantity);
            if (requireAuth('/cart')) navigate('/cart');
          }}
          disabled={soldOut}
          className="flex h-11 flex-1 items-center justify-center rounded-md bg-accent px-5 font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:bg-charcoal/20 disabled:text-charcoal/50 sm:flex-none"
        >
          Buy now
        </button>
        <button
          type="button"
          // The wishlist belongs to an account: guests log in, then return to this book.
          onClick={() => void toggleWishlist()}
          disabled={isUpdating}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="flex size-11 items-center justify-center rounded-md border border-charcoal/20 bg-white hover:border-accent hover:text-accent disabled:opacity-60"
        >
          <Heart size={20} className={wishlisted ? 'fill-accent text-accent' : ''} />
        </button>
      </div>

      {inCart > 0 && (
        <p className="text-sm text-charcoal/70">
          In your cart: <span className="font-semibold">{inCart}</span>
          {!canAdd && ' (maximum for this edition)'} ·{' '}
          <Link to="/cart" className="font-semibold text-accent hover:underline">
            View cart
          </Link>
        </p>
      )}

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

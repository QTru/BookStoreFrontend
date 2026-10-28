import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Download, PackageX, Truck, type LucideIcon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppliedVoucher } from '@/features/cart/hooks/useAppliedVoucher';
import VoucherPicker from '@/features/cart/components/VoucherPicker/VoucherPicker';
import { showToast } from '@/store/slices/toastSlice';
import { setQuantity } from '@/features/cart/cartSlice';
import { lineGroup, maxQuantity, type LineGroup } from '@/features/cart/cartRules';
import { useCartItems, type CartItem } from '@/features/cart/hooks/useCartItems';
import { useCartActions } from '@/features/cart/hooks/useCartActions';
import CartLineItem, { CartLineProblem, CartLineSkeleton } from '@/features/cart/components/CartLineItem/CartLineItem';
import CartSummary from '@/features/cart/components/CartSummary/CartSummary';
import EmptyCart from '@/features/cart/components/EmptyCart/EmptyCart';

type ReadyItem = Extract<CartItem, { status: 'ready' }>;

// Only in-stock copies are sold. Lines that sold out since they were added stay visible (not counted)
// so the customer can switch format or remove them, instead of them silently disappearing.
const GROUPS: { id: LineGroup; title: string; note: string; icon: LucideIcon }[] = [
  { id: 'now', title: 'Ships now', note: 'In stock', icon: Truck },
  { id: 'digital', title: 'Digital', note: 'Available instantly after payment', icon: Download },
  { id: 'soldOut', title: 'Out of stock', note: 'Not included in your total', icon: PackageX },
];

/** "nhung-nguoi-kinh-te-hoc-220" -> "Nhung nguoi kinh te hoc" (when the book itself can't be loaded). */
const titleFromSlug = (slug: string) => {
  const words = slug.replace(/-\d+$/, '').replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export default function Cart() {
  const dispatch = useAppDispatch();
  const { items, retry } = useCartItems();
  const actions = useCartActions();
  const cart = useAppSelector((state) => state.cart);

  const ready = items.filter((i): i is ReadyItem => i.status === 'ready');

  // Stock may have dropped since the book was added: bring quantities back down to what is left.
  // Sold-out lines (max 0) are left as they are and shown in their own section.
  // Not while the signed-in cart is still loading: those lines are about to be replaced.
  useEffect(() => {
    if (cart.status === 'loading') return;
    for (const { line, book, variant } of ready) {
      const max = maxQuantity(variant);
      if (max > 0 && line.quantity > max) {
        dispatch(setQuantity({ variantId: line.variantId, quantity: max, max }));
        dispatch(
          showToast({
            tone: 'warning',
            message: `Quantity updated: only ${max} of ${book.title} left in stock.`,
          }),
        );
      }
    }
  }, [dispatch, ready, cart.status]);

  // Totals (and the voucher check against orders.subtotal) only count lines that can be bought now.
  const buyable = ready.filter((i) => lineGroup(i.variant) !== 'soldOut');
  const soldOutCount = ready.length - buyable.length;
  const subtotal = buyable.reduce((sum, i) => sum + i.variant.salePrice * i.line.quantity, 0);
  const appliedVoucher = useAppliedVoucher(subtotal);
  const stillLoading = items.some((i) => i.status === 'loading');

  // Signed in, the cart is loaded from (or merged into) the account first.
  if (cart.status === 'loading') return <CartLoading />;
  if (items.length === 0) return <EmptyCart />;

  // Until every book has loaded the subtotal is incomplete: show the voucher as "checking", take nothing off.
  const voucherForUi = appliedVoucher && stillLoading ? { ...appliedVoucher, loading: true } : appliedVoucher;
  const voucherDiscount = appliedVoucher && !stillLoading ? appliedVoucher.eligibility.discount : 0;

  const coverTotal = buyable.reduce((sum, i) => sum + i.variant.coverPrice * i.line.quantity, 0);
  const itemCount = buyable.reduce((sum, i) => sum + i.line.quantity, 0);
  const others = items.filter((i) => i.status !== 'ready');

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold">Your cart</h1>
          <p className="mt-1 text-charcoal/70">
            {items.length} {items.length === 1 ? 'title' : 'titles'}
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/catalogue" className="font-semibold text-accent hover:underline">
            Continue shopping
          </Link>
          <button type="button" onClick={() => actions.clear(cart)} className="text-charcoal/50 hover:text-red-600">
            Clear cart
          </button>
        </div>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          {others.length > 0 && (
            <ul className="divide-y divide-charcoal/10 rounded-lg bg-white px-4 ring-1 ring-charcoal/10">
              {others.map((item) =>
                item.status === 'loading' ? (
                  <CartLineSkeleton key={item.line.variantId} />
                ) : (
                  <CartLineProblem
                    key={item.line.variantId}
                    title={'book' in item && item.book ? item.book.title : titleFromSlug(item.line.slug)}
                    message={item.status === 'unavailable' ? 'no longer available' : 'could not be loaded'}
                    onRetry={item.status === 'error' ? () => retry(item.line.slug) : undefined}
                    onRemove={() =>
                      actions.remove(
                        item.line,
                        item.index,
                        'book' in item && item.book ? item.book.title : titleFromSlug(item.line.slug),
                      )
                    }
                  />
                ),
              )}
            </ul>
          )}

          {GROUPS.map((group) => {
            const groupItems = ready.filter((i) => lineGroup(i.variant) === group.id);
            if (groupItems.length === 0) return null;
            const Icon = group.icon;
            return (
              <section
                key={group.id}
                aria-labelledby={`cart-${group.id}`}
                className="rounded-lg bg-white px-4 ring-1 ring-charcoal/10"
              >
                <h2 id={`cart-${group.id}`} className="flex items-center gap-2 border-b border-charcoal/10 py-3">
                  <Icon size={18} className={group.id === 'soldOut' ? 'text-red-600' : 'text-forest'} />
                  <span className="font-semibold">{group.title}</span>
                  <span className="text-sm text-charcoal/50">· {group.note}</span>
                </h2>
                <ul className="divide-y divide-charcoal/10">
                  {groupItems.map((item) => (
                    <CartLineItem
                      key={item.line.variantId}
                      line={item.line}
                      index={item.index}
                      book={item.book}
                      variant={item.variant}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <div className="lg:sticky lg:top-4">
          <CartSummary
            itemCount={itemCount}
            subtotal={subtotal}
            savings={coverTotal - subtotal}
            voucherDiscount={voucherDiscount}
            voucherCode={appliedVoucher?.code ?? null}
            voucherSlot={<VoucherPicker subtotal={subtotal} applied={voucherForUi} />}
            pending={others.length > 0}
            soldOutCount={soldOutCount}
          />
        </div>
      </div>
    </section>
  );
}

function CartLoading() {
  return (
    <section aria-busy="true" aria-label="Loading your cart">
      <div className="mb-6 h-9 w-48 animate-pulse rounded bg-charcoal/10" />
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-charcoal/10 rounded-lg bg-white px-4 ring-1 ring-charcoal/10">
          {[0, 1, 2].map((i) => (
            <CartLineSkeleton key={i} />
          ))}
        </ul>
        <div className="h-72 animate-pulse rounded-lg bg-charcoal/10" />
      </div>
    </section>
  );
}

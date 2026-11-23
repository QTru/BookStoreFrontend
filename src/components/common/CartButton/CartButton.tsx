import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { selectCartCount } from '@/features/cart/cartSlice';

/** Header link to the cart with the number of copies in it. */
export default function CartButton() {
  const count = useAppSelector(selectCartCount);

  return (
    <Link
      to="/cart"
      aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
      className="relative ml-auto p-2 hover:text-accent"
    >
      <ShoppingCart />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}

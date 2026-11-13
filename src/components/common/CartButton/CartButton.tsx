import { ShoppingCart } from 'lucide-react';

interface CartButtonProps {
  count: number;
}

export default function CartButton({ count }: CartButtonProps) {
  return (
    <button type="button" aria-label={`Cart, ${count} items`} className="relative ml-auto p-2">
      <ShoppingCart />
      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-white">
        {count}
      </span>
    </button>
  );
}
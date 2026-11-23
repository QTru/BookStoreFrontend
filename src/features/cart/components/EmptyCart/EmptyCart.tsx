import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export default function EmptyCart() {
  return (
    <section className="flex flex-col items-center gap-3 py-16 text-center">
      <span className="rounded-full bg-forest/5 p-6 text-forest/40">
        <ShoppingBag size={48} />
      </span>
      <h1 className="font-serif text-3xl font-bold">Your cart is empty</h1>
      <p className="text-charcoal/60">Find something you'll love to read.</p>
      <Link to="/catalogue" className="mt-2 rounded-md bg-accent px-5 py-2.5 font-semibold text-white hover:opacity-90">
        Browse the catalogue
      </Link>
    </section>
  );
}

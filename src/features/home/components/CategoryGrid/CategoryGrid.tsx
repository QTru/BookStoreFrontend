import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { CategoryOption } from '@/types/catalogue.types';
import { catalogueLink } from '@/features/catalogue/hooks/useCatalogueFilters';

interface CategoryGridProps {
  /** All categories from /filters; only the top-level ones with books are shown. */
  categories: CategoryOption[];
}

const MAX_TILES = 8;

/** Root categories, largest first; each opens the catalogue filtered to it (subcategories included). */
export default function CategoryGrid({ categories }: CategoryGridProps) {
  const roots = categories
    .filter((c) => c.parentId === null && c.bookCount > 0)
    .sort((a, b) => b.bookCount - a.bookCount || a.name.localeCompare(b.name))
    .slice(0, MAX_TILES);

  if (roots.length === 0) return null;

  return (
    <section aria-labelledby="home-categories">
      <h2 id="home-categories" className="mb-4 font-serif text-2xl font-bold">
        Shop by category
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {roots.map((category) => (
          <li key={category.id}>
            <Link
              to={catalogueLink({ categoryIds: [category.id] }).to}
              className="group flex h-full items-center justify-between gap-2 rounded-lg bg-forest/5 p-4 transition-colors hover:bg-forest hover:text-paper"
            >
              <span className="min-w-0">
                <span className="block truncate font-serif font-bold">{category.name}</span>
                <span className="text-xs text-charcoal/60 group-hover:text-paper/70">
                  {category.bookCount} {category.bookCount === 1 ? 'book' : 'books'}
                </span>
              </span>
              <ChevronRight size={18} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

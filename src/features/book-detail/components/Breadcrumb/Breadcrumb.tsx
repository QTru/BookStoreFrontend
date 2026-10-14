import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { Category } from '@/types/catalogue.types';

interface BreadcrumbProps {
  categories: Category[];
}

/** Catalogue › Literature › Novels — each category opens the catalogue filtered by it. */
export default function Breadcrumb({ categories }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm">
      <ol className="flex flex-wrap items-center gap-1 text-charcoal/60">
        <li>
          <Link to="/catalogue" className="hover:text-accent">
            Catalogue
          </Link>
        </li>
        {categories.map((category, index) => {
          const isLast = index === categories.length - 1;
          return (
            <li key={category.id} className="flex items-center gap-1">
              <ChevronRight size={14} aria-hidden="true" />
              <Link
                to={`/catalogue?cat=${category.id}`}
                aria-current={isLast ? 'page' : undefined}
                className={isLast ? 'font-semibold text-charcoal hover:text-accent' : 'hover:text-accent'}
              >
                {category.name}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

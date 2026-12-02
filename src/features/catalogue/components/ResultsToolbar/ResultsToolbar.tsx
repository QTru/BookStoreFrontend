import { SlidersHorizontal } from 'lucide-react';
import type { SortOption } from '@/types/catalogue.types';
import { SORT_LABELS } from '../../catalogueLabels';
import { PAGE_SIZES } from '../../hooks/useCatalogueFilters';

interface ResultsToolbarProps {
  totalElements: number | null;
  sort: SortOption;
  size: number;
  activeFilterCount: number;
  /** A search text is set, so "Most relevant" can be chosen. */
  hasKeyword: boolean;
  onSortChange: (sort: SortOption) => void;
  onSizeChange: (size: number) => void;
  onOpenFilters: () => void;
}

const selectClass =
  'rounded-md border border-charcoal/20 bg-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent';

export default function ResultsToolbar({
  totalElements,
  sort,
  size,
  activeFilterCount,
  hasKeyword,
  onSortChange,
  onSizeChange,
  onOpenFilters,
}: ResultsToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onOpenFilters}
        className="flex items-center gap-2 rounded-md border border-charcoal/20 bg-white px-3 py-1.5 text-sm font-semibold lg:hidden"
      >
        <SlidersHorizontal size={16} />
        Filters{activeFilterCount > 0 && ` (${activeFilterCount})`}
      </button>

      <p className="text-sm text-charcoal/70" aria-live="polite">
        {totalElements === null ? 'Loading…' : `${totalElements} ${totalElements === 1 ? 'book' : 'books'}`}
      </p>

      <div className="ml-auto flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="hidden sm:inline">Sort by</span>
          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value as SortOption)}
            className={selectClass}
          >
            {(Object.keys(SORT_LABELS) as SortOption[])
              .filter((option) => option !== 'relevance' || hasKeyword)
              .map((option) => (
                <option key={option} value={option}>
                  {SORT_LABELS[option]}
                </option>
              ))}
          </select>
        </label>
        <label className="hidden items-center gap-2 text-sm sm:flex">
          Show
          <select value={size} onChange={(event) => onSizeChange(Number(event.target.value))} className={selectClass}>
            {PAGE_SIZES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

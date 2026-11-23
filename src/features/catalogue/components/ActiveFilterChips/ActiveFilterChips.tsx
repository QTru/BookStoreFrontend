import { X } from 'lucide-react';
import type { CatalogueFacets, CatalogueQuery, Category } from '@/types/catalogue.types';
import { formatShortVnd } from '@/utils/formatCurrency';
import { FORMAT_LABELS, languageLabel } from '../../catalogueLabels';
import type { FilterPatch } from '../../hooks/useCatalogueFilters';

interface ActiveFilterChipsProps {
  query: CatalogueQuery;
  categories: Category[];
  facets: CatalogueFacets;
  onFilterChange: (patch: FilterPatch) => void;
  onClearAll: () => void;
}

interface Chip {
  key: string;
  label: string;
  remove: FilterPatch;
}

function priceLabel(min: number | null, max: number | null) {
  if (min !== null && max !== null) return `${formatShortVnd(min)} – ${formatShortVnd(max)}`;
  if (min !== null) return `From ${formatShortVnd(min)}`;
  return `Up to ${formatShortVnd(max ?? 0)}`;
}

export default function ActiveFilterChips({ query, categories, facets, onFilterChange, onClearAll }: ActiveFilterChipsProps) {
  const nameOf = (list: { id: number; name: string }[], id: number) => list.find((item) => item.id === id)?.name ?? `#${id}`;
  const without = <T,>(list: T[], value: T) => list.filter((item) => item !== value);

  const chips: Chip[] = [
    ...(query.q ? [{ key: 'q', label: `“${query.q}”`, remove: { q: '' } }] : []),
    ...query.categoryIds.map((id) => ({
      key: `cat-${id}`,
      label: nameOf(categories, id),
      remove: { categoryIds: without(query.categoryIds, id) },
    })),
    ...(query.minPrice !== null || query.maxPrice !== null
      ? [{ key: 'price', label: priceLabel(query.minPrice, query.maxPrice), remove: { minPrice: null, maxPrice: null } }]
      : []),
    ...query.formats.map((format) => ({
      key: `fmt-${format}`,
      label: FORMAT_LABELS[format],
      remove: { formats: without(query.formats, format) },
    })),
    ...query.publisherIds.map((id) => ({
      key: `pub-${id}`,
      label: nameOf(facets.publishers, id),
      remove: { publisherIds: without(query.publisherIds, id) },
    })),
    ...query.authorIds.map((id) => ({
      key: `author-${id}`,
      label: nameOf(facets.authors, id),
      remove: { authorIds: without(query.authorIds, id) },
    })),
    ...(query.inStockOnly ? [{ key: 'stock', label: 'In stock', remove: { inStockOnly: false } }] : []),
    ...(query.onSaleOnly ? [{ key: 'sale', label: 'On sale', remove: { onSaleOnly: false } }] : []),
    ...(query.language ? [{ key: 'lang', label: languageLabel(query.language), remove: { language: null } }] : []),
  ];

  if (chips.length === 0) return null;

  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <li key={chip.key}>
          <button
            type="button"
            onClick={() => onFilterChange(chip.remove)}
            aria-label={`Remove filter ${chip.label}`}
            className="flex items-center gap-1 rounded-full bg-forest/10 py-1 pl-3 pr-2 text-sm text-forest transition-colors hover:bg-forest/20"
          >
            {chip.label}
            <X size={14} />
          </button>
        </li>
      ))}
      <li>
        <button type="button" onClick={onClearAll} className="px-2 text-sm font-semibold text-accent hover:underline">
          Clear all
        </button>
      </li>
    </ul>
  );
}

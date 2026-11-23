import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import type { CatalogueFacets, CatalogueQuery, Category } from '@/types/catalogue.types';
import type { FilterPatch } from '../../hooks/useCatalogueFilters';
import CategoryTree from './CategoryTree';
import PriceRangeFilter from './PriceRangeFilter';
import FormatFilter from './FormatFilter';
import SearchableCheckList from './SearchableCheckList';
import AvailabilityFilter from './AvailabilityFilter';

interface FilterSidebarProps {
  query: CatalogueQuery;
  categories: Category[];
  facets: CatalogueFacets;
  onFilterChange: (patch: FilterPatch) => void;
}

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-charcoal/10 py-4 last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={18} className="text-charcoal/50 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

export default function FilterSidebar({ query, categories, facets, onFilterChange }: FilterSidebarProps) {
  return (
    <div>
      <FilterSection title="Categories">
        <CategoryTree
          categories={categories}
          selectedIds={query.categoryIds}
          onChange={(categoryIds) => onFilterChange({ categoryIds })}
        />
      </FilterSection>

      <FilterSection title="Price">
        <PriceRangeFilter
          key={`${query.minPrice}-${query.maxPrice}`}
          min={query.minPrice}
          max={query.maxPrice}
          onChange={(minPrice, maxPrice) => onFilterChange({ minPrice, maxPrice })}
        />
      </FilterSection>

      <FilterSection title="Format">
        <FormatFilter selected={query.formats} onChange={(formats) => onFilterChange({ formats })} />
      </FilterSection>

      <FilterSection title="Availability">
        <AvailabilityFilter
          inStockOnly={query.inStockOnly}
          language={query.language}
          languages={facets.languages}
          onInStockChange={(inStockOnly) => onFilterChange({ inStockOnly })}
          onSaleOnly={query.onSaleOnly}
          onSaleChange={(onSaleOnly) => onFilterChange({ onSaleOnly })}
          onLanguageChange={(language) => onFilterChange({ language })}
        />
      </FilterSection>

      <FilterSection title="Publisher" defaultOpen={query.publisherIds.length > 0}>
        <SearchableCheckList
          label="Publishers"
          options={facets.publishers}
          selectedIds={query.publisherIds}
          onChange={(publisherIds) => onFilterChange({ publisherIds })}
        />
      </FilterSection>

      <FilterSection title="Author" defaultOpen={query.authorIds.length > 0}>
        <SearchableCheckList
          label="Authors"
          options={facets.authors}
          selectedIds={query.authorIds}
          onChange={(authorIds) => onFilterChange({ authorIds })}
        />
      </FilterSection>
    </div>
  );
}

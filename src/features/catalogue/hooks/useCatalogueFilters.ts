import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { CatalogueQuery, FormatType, SortOption } from '@/types/catalogue.types';
import { trackCatalogueChange } from '@/features/tracking';

export const PAGE_SIZES = [12, 24, 48] as const;
const DEFAULT_SIZE = PAGE_SIZES[0];
const SORTS: SortOption[] = [
  'relevance',
  'newest',
  'price_asc',
  'price_desc',
  'rating',
  'title',
  'bestselling',
  'discount',
];

/** With a search text the best match comes first; without one there is nothing to rank by. */
const defaultSort = (q: string): SortOption => (q.trim() ? 'relevance' : 'newest');
const FORMATS: FormatType[] = ['PAPERBACK', 'HARDCOVER', 'EBOOK', 'AUDIOBOOK'];

export type FilterPatch = Partial<Omit<CatalogueQuery, 'page'>>;

const parseIds = (value: string | null) =>
  (value ?? '')
    .split(',')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);

const parseNumber = (value: string | null) => {
  if (value === null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

function parseQuery(params: URLSearchParams): CatalogueQuery {
  const q = params.get('q') ?? '';
  const sort = params.get('sort') as SortOption;
  const size = Number(params.get('size'));
  const page = Number(params.get('page'));

  return {
    q,
    categoryIds: parseIds(params.get('cat')),
    minPrice: parseNumber(params.get('min')),
    maxPrice: parseNumber(params.get('max')),
    formats: (params.get('fmt') ?? '').split(',').filter((f): f is FormatType => FORMATS.includes(f as FormatType)),
    publisherIds: parseIds(params.get('pub')),
    authorIds: parseIds(params.get('author')),
    inStockOnly: params.get('inStock') === '1',
    onSaleOnly: params.get('sale') === '1',
    language: params.get('lang') || null,
    sort: SORTS.includes(sort) && (sort !== 'relevance' || q.trim()) ? sort : defaultSort(q),
    page: Number.isInteger(page) && page > 0 ? page : 1,
    size: (PAGE_SIZES as readonly number[]).includes(size) ? size : DEFAULT_SIZE,
  };
}

// Only non-default values are written, so the URL stays short.
function toParams(query: CatalogueQuery): URLSearchParams {
  const params = new URLSearchParams();
  const set = (key: string, value: string | null) => {
    if (value) params.set(key, value);
  };
  set('q', query.q.trim() || null);
  set('cat', query.categoryIds.join(','));
  set('min', query.minPrice === null ? null : String(query.minPrice));
  set('max', query.maxPrice === null ? null : String(query.maxPrice));
  set('fmt', query.formats.join(','));
  set('pub', query.publisherIds.join(','));
  set('author', query.authorIds.join(','));
  set('inStock', query.inStockOnly ? '1' : null);
  set('sale', query.onSaleOnly ? '1' : null);
  set('lang', query.language);
  set('sort', query.sort === defaultSort(query.q) ? null : query.sort);
  set('page', query.page > 1 ? String(query.page) : null);
  set('size', query.size === DEFAULT_SIZE ? null : String(query.size));
  return params;
}

/**
 * A catalogue link plus the exact query the catalogue will build from it. Searching with that
 * query elsewhere (e.g. a home page shelf) shares the RTK Query cache entry with the catalogue.
 */
export function catalogueLink(patch: FilterPatch = {}): { to: string; query: CatalogueQuery } {
  const query = { ...parseQuery(new URLSearchParams()), ...patch };
  // The default order depends on the search text: without a sort of its own, a keyword link is ranked by relevance.
  if (patch.sort === undefined) query.sort = defaultSort(query.q);
  const search = toParams(query).toString();
  return { to: search ? `/catalogue?${search}` : '/catalogue', query };
}

/** Catalogue filters live in the URL so links can be shared and Back/Forward work. */
export function useCatalogueFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseQuery(searchParams), [searchParams]);

  // Any filter change goes back to page 1.
  const updateFilters = useCallback(
    (patch: FilterPatch) => {
      trackCatalogueChange(query, patch);
      setSearchParams(toParams({ ...query, ...patch, page: 1 }));
    },
    [query, setSearchParams],
  );

  const setPage = useCallback(
    (page: number) => setSearchParams(toParams({ ...query, page })),
    [query, setSearchParams],
  );

  const clearFilters = useCallback(
    () => setSearchParams(toParams({ ...parseQuery(new URLSearchParams()), sort: query.sort, size: query.size })),
    [query.sort, query.size, setSearchParams],
  );

  const activeFilterCount =
    (query.q ? 1 : 0) +
    query.categoryIds.length +
    (query.minPrice !== null || query.maxPrice !== null ? 1 : 0) +
    query.formats.length +
    query.publisherIds.length +
    query.authorIds.length +
    (query.inStockOnly ? 1 : 0) +
    (query.onSaleOnly ? 1 : 0) +
    (query.language ? 1 : 0);

  return { query, updateFilters, setPage, clearFilters, activeFilterCount };
}

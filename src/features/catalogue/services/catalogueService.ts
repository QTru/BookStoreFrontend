import type {
  BookSummary,
  CatalogueFacets,
  CatalogueQuery,
  Category,
  Page,
} from '@/types/catalogue.types';
import { MOCK_AUTHORS, MOCK_BOOKS, MOCK_CATEGORIES, MOCK_PUBLISHERS } from './mockData';

// Mock implementation. When the backend is ready, replace the bodies with fetch calls
// (e.g. GET /api/catalogue?categoryIds=..&page=..) — the signatures stay the same.

const MOCK_DELAY_MS = 300;

const delay = <T,>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), MOCK_DELAY_MS));

export function getCategories(): Promise<Category[]> {
  return delay(MOCK_CATEGORIES);
}

export function getFacets(): Promise<CatalogueFacets> {
  const languages = [...new Set(MOCK_BOOKS.map((book) => book.language))].sort();
  return delay({ publishers: MOCK_PUBLISHERS, authors: MOCK_AUTHORS, languages });
}

/** Selected categories plus all their descendants (picking a parent includes its children). */
export function expandCategoryIds(selected: number[], categories: Category[]): Set<number> {
  const result = new Set<number>();
  const visit = (id: number) => {
    if (result.has(id)) return;
    result.add(id);
    categories.filter((c) => c.parentId === id).forEach((child) => visit(child.id));
  };
  selected.forEach(visit);
  return result;
}

const normalize = (text: string) =>
  text.replace(/đ/gi, 'd').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const comparators: Record<CatalogueQuery['sort'], (a: BookSummary, b: BookSummary) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  price_asc: (a, b) => a.minSalePrice - b.minSalePrice,
  price_desc: (a, b) => b.minSalePrice - a.minSalePrice,
  rating: (a, b) => b.avgRating - a.avgRating || b.reviewCount - a.reviewCount,
  title: (a, b) => a.title.localeCompare(b.title, 'vi'),
};

export function searchBooks(query: CatalogueQuery): Promise<Page<BookSummary>> {
  const categoryIds = expandCategoryIds(query.categoryIds, MOCK_CATEGORIES);
  const keyword = normalize(query.q.trim());

  const matches = MOCK_BOOKS.filter((book) => {
    if (keyword && !normalize(`${book.title} ${book.authors.join(' ')}`).includes(keyword)) return false;
    if (categoryIds.size > 0 && !categoryIds.has(book.categoryId)) return false;
    if (query.minPrice !== null && book.minSalePrice < query.minPrice) return false;
    if (query.maxPrice !== null && book.minSalePrice > query.maxPrice) return false;
    if (query.formats.length > 0 && !book.formats.some((f) => query.formats.includes(f))) return false;
    if (query.publisherIds.length > 0 && !book.publisherIds.some((id) => query.publisherIds.includes(id))) {
      return false;
    }
    if (query.authorIds.length > 0 && !book.authorIds.some((id) => query.authorIds.includes(id))) return false;
    if (query.inStockOnly && !book.inStock) return false;
    if (query.language && book.language !== query.language) return false;
    return true;
  }).sort(comparators[query.sort]);

  const totalPages = Math.max(1, Math.ceil(matches.length / query.size));
  const pageIndex = Math.min(Math.max(query.page, 1), totalPages) - 1;

  return delay({
    content: matches.slice(pageIndex * query.size, (pageIndex + 1) * query.size),
    totalElements: matches.length,
    totalPages,
    number: pageIndex,
    size: query.size,
  });
}

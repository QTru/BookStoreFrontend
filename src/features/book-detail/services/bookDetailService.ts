import { apiGet } from '@/services/api';
import type { Page } from '@/types/catalogue.types';
import type { BookDetail, RelatedBooks, Review } from '@/types/bookDetail.types';

// Backend: BookStoreBackend controllers/CatalogueController.java (book detail section)

const bookPath = (slug: string) => `/api/catalogue/books/${encodeURIComponent(slug)}`;

/** Rejects with ApiError status 404 when the book does not exist or is not for sale. */
export function getBookDetail(slug: string, signal?: AbortSignal): Promise<BookDetail> {
  return apiGet<BookDetail>(bookPath(slug), undefined, signal);
}

/** page is 0-based. */
export function getBookReviews(slug: string, page: number, size: number, signal?: AbortSignal): Promise<Page<Review>> {
  return apiGet<Page<Review>>(`${bookPath(slug)}/reviews`, { page, size }, signal);
}

export function getRelatedBooks(slug: string, signal?: AbortSignal): Promise<RelatedBooks> {
  return apiGet<RelatedBooks>(`${bookPath(slug)}/related`, undefined, signal);
}

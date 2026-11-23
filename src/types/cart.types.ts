/**
 * One line of the guest cart. Only identifiers and the quantity are kept: price, stock, title
 * and cover always come fresh from the API (GET /api/catalogue/books/{slug}).
 */
export interface CartLine {
  variantId: number;
  /** The book's slug, used to load its details (one request per book, cached). */
  slug: string;
  quantity: number;
  /** Epoch ms; keeps lines in the order they were added. */
  addedAt: number;
}

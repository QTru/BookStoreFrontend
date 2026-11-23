import type { CartLine } from '@/types/cart.types';

/** Bump the version when CartLine changes shape; old data is then ignored. */
export const CART_STORAGE_KEY = 'bookstore.cart.v1';

const isCartLine = (value: unknown): value is CartLine => {
  if (typeof value !== 'object' || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    Number.isInteger(line.variantId) &&
    typeof line.slug === 'string' &&
    line.slug !== '' &&
    Number.isInteger(line.quantity) &&
    (line.quantity as number) > 0 &&
    typeof line.addedAt === 'number'
  );
};

/** Saved cart lines; an empty cart when storage is unavailable or the data is not valid. */
export function loadCart(raw?: string | null): CartLine[] {
  try {
    const text = raw === undefined ? localStorage.getItem(CART_STORAGE_KEY) : raw;
    if (!text) return [];
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed)) return [];
    // Keep the valid lines, one per edition.
    const seen = new Set<number>();
    return parsed.filter((l): l is CartLine => isCartLine(l) && !seen.has(l.variantId) && !!seen.add(l.variantId));
  } catch {
    return [];
  }
}

export function saveCart(lines: CartLine[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Private mode / storage full: the cart still works for this visit.
  }
}

/** The applied voucher code lives under its own key, so the saved cart lines keep their format. */
export const VOUCHER_STORAGE_KEY = 'bookstore.voucher.v1';

export function loadVoucher(raw?: string | null): string | null {
  try {
    const text = raw === undefined ? localStorage.getItem(VOUCHER_STORAGE_KEY) : raw;
    return text && /^[A-Za-z0-9_-]{1,50}$/.test(text) ? text.toUpperCase() : null;
  } catch {
    return null;
  }
}

export function saveVoucher(code: string | null) {
  try {
    if (code) localStorage.setItem(VOUCHER_STORAGE_KEY, code);
    else localStorage.removeItem(VOUCHER_STORAGE_KEY);
  } catch {
    // Storage unavailable: the voucher still applies for this visit.
  }
}

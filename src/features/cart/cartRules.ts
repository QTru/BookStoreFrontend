import type { Variant } from '@/types/bookDetail.types';
import { MAX_PREORDER_QUANTITY, isDigital } from '@/features/book-detail/bookDetailLabels';

export type LineGroup = 'now' | 'preorder' | 'digital';

/**
 * Most copies of one edition the cart may hold:
 * - digital: 1 (one purchase gives the licence)
 * - physical in stock: the unreserved stock
 * - physical out of stock: a pre-order of up to MAX_PREORDER_QUANTITY
 */
export function maxQuantity(variant: Variant): number {
  if (isDigital(variant)) return 1;
  if (variant.inStock) return Math.max(1, variant.availableQuantity ?? 1);
  return MAX_PREORDER_QUANTITY;
}

/** Which shipment a line belongs to: in-stock copies ship first, pre-orders when restocked. */
export function lineGroup(variant: Variant): LineGroup {
  if (isDigital(variant)) return 'digital';
  return variant.inStock ? 'now' : 'preorder';
}

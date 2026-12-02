import type {
  DeliveryState,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  RefundStatus,
  ReturnReason,
  ShipmentStatus,
} from '@/types/order.types';

export const ORDER_STATUS: Record<OrderStatus, { label: string; badge: string }> = {
  PENDING: { label: 'Awaiting confirmation', badge: 'bg-amber-100 text-amber-800' },
  CONFIRMED: { label: 'Confirmed', badge: 'bg-sky-100 text-sky-800' },
  PROCESSING: { label: 'Processing', badge: 'bg-sky-100 text-sky-800' },
  SHIPPING: { label: 'Shipping', badge: 'bg-indigo-100 text-indigo-800' },
  COMPLETED: { label: 'Completed', badge: 'bg-forest/10 text-forest' },
  CANCELLED: { label: 'Cancelled', badge: 'bg-charcoal/10 text-charcoal/70' },
};

/** Filter tabs on the orders page; "processing" covers both CONFIRMED and PROCESSING. */
export const ORDER_TABS: { key: string; label: string; statuses: OrderStatus[] }[] = [
  { key: 'all', label: 'All', statuses: [] },
  { key: 'pending', label: 'To confirm', statuses: ['PENDING'] },
  { key: 'processing', label: 'Processing', statuses: ['CONFIRMED', 'PROCESSING'] },
  { key: 'shipping', label: 'Shipping', statuses: ['SHIPPING'] },
  { key: 'completed', label: 'Completed', statuses: ['COMPLETED'] },
  { key: 'cancelled', label: 'Cancelled', statuses: ['CANCELLED'] },
];

export const DELIVERY_STATE: Record<DeliveryState, { label: string; tone: string }> = {
  PREPARING: { label: 'Preparing', tone: 'text-amber-700' },
  SHIPPED: { label: 'On the way', tone: 'text-indigo-700' },
  DELIVERED: { label: 'Delivered', tone: 'text-forest' },
  AWAITING_PAYMENT: { label: 'Available after payment', tone: 'text-amber-700' },
  CANCELLED: { label: 'Cancelled', tone: 'text-charcoal/50' },
};

export const SHIPMENT_STATUS: Record<ShipmentStatus, string> = {
  PREPARING: 'Preparing',
  SHIPPED: 'On the way',
  DELIVERED: 'Delivered',
};

export const RETURN_REASON: Record<ReturnReason, string> = {
  CHANGED_MIND: 'I changed my mind',
  DAMAGED: 'Damaged in transit',
  PRINT_DEFECT: 'Printing defect or missing pages',
  WRONG_ITEM: 'Wrong book delivered',
  EBOOK_DEFECT: 'The file is broken or will not open',
  OTHER: 'Another reason',
};

export const RETURN_STATUS: Record<RefundStatus, { label: string; badge: string }> = {
  REQUESTED: { label: 'Waiting for review', badge: 'bg-amber-100 text-amber-800' },
  APPROVED: { label: 'Approved: send the books back', badge: 'bg-sky-100 text-sky-800' },
  REJECTED: { label: 'Not accepted', badge: 'bg-charcoal/10 text-charcoal/70' },
  REFUNDED: { label: 'Refunded', badge: 'bg-forest/10 text-forest' },
};

export const PAYMENT_METHOD: Record<PaymentMethod, string> = {
  COD: 'Cash on delivery',
  BANK_TRANSFER: 'Bank transfer',
  E_WALLET: 'E-wallet',
  CARD: 'Card',
};

export const PAYMENT_STATUS: Record<PaymentStatus, string> = {
  PENDING: 'Not paid yet',
  PAID: 'Paid',
  FAILED: 'Payment failed',
  CANCELLED: 'Payment cancelled',
};

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** "24 Nov 2026" */
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
/** "24 Nov 2026, 14:05" */
export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso));

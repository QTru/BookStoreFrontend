import type { AccountStatus, BookStatus, Role, Usage } from '@/types/admin.types';

export const BOOK_STATUS: Record<BookStatus, { label: string; badge: string }> = {
  ACTIVE: { label: 'Active', badge: 'bg-forest/10 text-forest' },
  HIDDEN: { label: 'Hidden', badge: 'bg-amber-100 text-amber-800' },
  DISCONTINUED: { label: 'Discontinued', badge: 'bg-charcoal/10 text-charcoal/70' },
};

export const ACCOUNT_STATUS: Record<AccountStatus, { label: string; badge: string }> = {
  ACTIVE: { label: 'Active', badge: 'bg-forest/10 text-forest' },
  DISABLED: { label: 'Disabled', badge: 'bg-red-100 text-red-700' },
};

export const ROLE: Record<Role, { label: string; badge: string }> = {
  CUSTOMER: { label: 'Customer', badge: 'bg-sky-100 text-sky-800' },
  ADMIN: { label: 'Admin', badge: 'bg-forest text-paper' },
};

/** The "can it be deleted" filter of every admin list. */
export const USAGE_OPTIONS: { value: Usage; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'deletable', label: 'Can be deleted' },
  { value: 'in-use', label: 'In use (cannot delete)' },
];

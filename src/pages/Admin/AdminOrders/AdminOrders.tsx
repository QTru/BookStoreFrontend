import { useEffect, useId } from 'react';
import Pagination from '@/components/common/Pagination/Pagination';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '@/features/orders/orderLabels';
import { useGetAdminOrderCountsQuery, useGetAdminOrdersQuery } from '@/features/admin/services/adminApi';
import { useListParams } from '@/features/admin/hooks/useListParams';
import AdminOrdersTable from '@/features/admin/components/AdminOrdersTable/AdminOrdersTable';
import { FilterSelect, ResultCount, SearchInput, Toolbar } from '@/features/admin/components/ListControls/ListControls';
import { AdminPageHeader } from '@/features/admin/components/AdminUi/AdminUi';
import type { OrderStatus, PaymentMethod, PaymentStatus } from '@/types/order.types';

const DEFAULTS = { q: '', status: '', paymentMethod: '', paymentStatus: '', from: '', to: '', sort: 'newest' };
const STATUSES = Object.keys(ORDER_STATUS) as OrderStatus[];

/** Online orders sorted by purchase date (newest first by default). Read only: orders are not edited. */
export default function AdminOrders() {
  const { values, page, update } = useListParams(DEFAULTS);
  const fromId = useId();
  const toId = useId();
  const shared = {
    q: values.q,
    paymentMethod: values.paymentMethod as PaymentMethod | '',
    paymentStatus: values.paymentStatus as PaymentStatus | '',
    from: values.from,
    to: values.to,
  };
  const { data, isLoading, isFetching } = useGetAdminOrdersQuery({
    ...shared,
    status: values.status as OrderStatus | '',
    sort: values.sort as 'newest' | 'oldest',
    page: page - 1,
  });
  const { data: counts } = useGetAdminOrderCountsQuery(shared);

  useEffect(() => {
    document.title = 'Orders · Admin';
  }, []);

  const filtered = Object.entries(values).some(
    ([k, v]) => k !== 'status' && v !== DEFAULTS[k as keyof typeof DEFAULTS],
  );
  const tabs: { value: string; label: string; count?: number }[] = [
    { value: '', label: 'All', count: counts?.ALL },
    ...STATUSES.map((s) => ({ value: s, label: ORDER_STATUS[s].label, count: counts?.[s] })),
  ];

  return (
    <>
      <AdminPageHeader
        title="Orders"
        description="Orders placed online, sorted by purchase date. An order placed by a customer is not edited here."
      />
      <div role="tablist" aria-label="Order status" className="mb-3 flex gap-1 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const active = values.status === t.value;
          return (
            <button
              key={t.value || 'all'}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => update({ status: t.value })}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                active ? 'bg-forest text-paper' : 'bg-white text-charcoal/70 ring-1 ring-charcoal/10 hover:bg-forest/5'
              }`}
            >
              {t.label}
              {t.count !== undefined && (
                <span className={`rounded-full px-1.5 text-xs ${active ? 'bg-paper/20' : 'bg-charcoal/10'}`}>
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <Toolbar active={filtered} onClear={() => update({ ...DEFAULTS, status: values.status })}>
        <SearchInput
          value={values.q}
          onChange={(q) => update({ q })}
          placeholder="Order code, customer name, email or phone"
          label="Search orders"
        />
        <FilterSelect
          label="Payment"
          value={values.paymentMethod}
          onChange={(paymentMethod) => update({ paymentMethod })}
          options={[
            { value: '', label: 'All' },
            ...(Object.keys(PAYMENT_METHOD) as PaymentMethod[]).map((m) => ({ value: m, label: PAYMENT_METHOD[m] })),
          ]}
        />
        <FilterSelect
          label="Paid"
          value={values.paymentStatus}
          onChange={(paymentStatus) => update({ paymentStatus })}
          options={[
            { value: '', label: 'All' },
            ...(Object.keys(PAYMENT_STATUS) as PaymentStatus[]).map((s) => ({ value: s, label: PAYMENT_STATUS[s] })),
          ]}
        />
        <div className="flex items-center gap-1.5">
          <label htmlFor={fromId} className="text-xs font-semibold text-charcoal/60">
            From
          </label>
          <input
            id={fromId}
            type="date"
            value={values.from}
            max={values.to || undefined}
            onChange={(e) => update({ from: e.target.value })}
            className="rounded-md border border-charcoal/20 bg-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <label htmlFor={toId} className="text-xs font-semibold text-charcoal/60">
            to
          </label>
          <input
            id={toId}
            type="date"
            value={values.to}
            min={values.from || undefined}
            onChange={(e) => update({ to: e.target.value })}
            className="rounded-md border border-charcoal/20 bg-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <FilterSelect
          label="Sort"
          value={values.sort}
          onChange={(sort) => update({ sort })}
          options={[
            { value: 'newest', label: 'Newest first' },
            { value: 'oldest', label: 'Oldest first' },
          ]}
        />
      </Toolbar>
      {data && <ResultCount page={page} size={data.size} total={data.totalElements} noun="orders" />}
      <AdminOrdersTable orders={data?.content} loading={isLoading} fetching={isFetching && !isLoading} />
      {data && (
        <div className="mt-4">
          <Pagination page={page} totalPages={data.totalPages} onPageChange={(p) => update({ page: p })} />
        </div>
      )}
    </>
  );
}

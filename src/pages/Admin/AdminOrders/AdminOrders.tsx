import { useEffect, useId } from 'react';
import { Check } from 'lucide-react';
import Pagination from '@/components/common/Pagination/Pagination';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '@/features/orders/orderLabels';
import { useGetAdminOrderCountsQuery, useGetAdminOrdersQuery } from '@/features/admin/services/adminApi';
import { useListParams } from '@/features/admin/hooks/useListParams';
import { formatSort, joinList, parseSort, splitList, toggleSort } from '@/features/admin/sorting';
import AdminOrdersTable from '@/features/admin/components/AdminOrdersTable/AdminOrdersTable';
import { MultiSelect, ResultCount, SearchInput, Toolbar } from '@/features/admin/components/ListControls/ListControls';
import { AdminPageHeader } from '@/features/admin/components/AdminUi/AdminUi';
import ExportButton from '@/features/admin/components/ExportButton/ExportButton';
import type { OrderStatus, PaymentMethod, PaymentStatus } from '@/types/order.types';

const DEFAULTS = { q: '', status: '', paymentMethod: '', paymentStatus: '', from: '', to: '', sort: '' };
const STATUSES = Object.keys(ORDER_STATUS) as OrderStatus[];

/**
 * Online orders, newest purchase first unless the admin sorts by column headers. Statuses are chips
 * that can be combined ("Awaiting confirmation" + "Confirmed"). Read only: orders are not edited.
 */
export default function AdminOrders() {
  const { values, page, update } = useListParams(DEFAULTS);
  const fromId = useId();
  const toId = useId();
  const statuses = splitList(values.status) as OrderStatus[];
  const sort = parseSort(values.sort);
  const shared = {
    q: values.q,
    paymentMethod: splitList(values.paymentMethod) as PaymentMethod[],
    paymentStatus: splitList(values.paymentStatus) as PaymentStatus[],
    from: values.from,
    to: values.to,
  };
  const { data, isLoading, isFetching } = useGetAdminOrdersQuery({
    ...shared,
    status: statuses,
    sort: values.sort,
    page: page - 1,
  });
  const { data: counts } = useGetAdminOrderCountsQuery(shared);

  useEffect(() => {
    document.title = 'Orders · Admin';
  }, []);

  const filtered = Object.entries(values).some(
    ([k, v]) => k !== 'status' && v !== DEFAULTS[k as keyof typeof DEFAULTS],
  );
  const toggleStatus = (s: OrderStatus) =>
    update({ status: joinList(statuses.includes(s) ? statuses.filter((x) => x !== s) : [...statuses, s]) });
  const chip = (active: boolean) =>
    `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
      active ? 'bg-forest text-paper' : 'bg-white text-charcoal/70 ring-1 ring-charcoal/10 hover:bg-forest/5'
    }`;
  const count = (n: number | undefined, active: boolean) =>
    n !== undefined && (
      <span className={`rounded-full px-1.5 text-xs ${active ? 'bg-paper/20' : 'bg-charcoal/10'}`}>{n}</span>
    );

  return (
    <>
      <AdminPageHeader
        title="Orders"
        description="Orders placed online, newest purchase first. Pick one or more statuses; click column headers to sort."
        actions={
          <ExportButton
            url="/api/admin/orders/excel"
            fileName="orders.xlsx"
            disabled={data?.totalElements === 0}
            params={{ ...shared, status: statuses, sort: values.sort }}
          />
        }
      />
      <div role="group" aria-label="Order status" className="mb-3 flex gap-1 overflow-x-auto pb-1">
        <button
          type="button"
          aria-pressed={statuses.length === 0}
          onClick={() => update({ status: '' })}
          className={chip(statuses.length === 0)}
        >
          All {count(counts?.ALL, statuses.length === 0)}
        </button>
        {STATUSES.map((s) => {
          const active = statuses.includes(s);
          return (
            <button
              key={s}
              type="button"
              aria-pressed={active}
              onClick={() => toggleStatus(s)}
              className={chip(active)}
            >
              {active && <Check size={14} aria-hidden="true" />}
              {ORDER_STATUS[s].label}
              {count(counts?.[s], active)}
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
        <MultiSelect
          label="Payment"
          values={shared.paymentMethod}
          onChange={(v) => update({ paymentMethod: joinList(v) })}
          options={(Object.keys(PAYMENT_METHOD) as PaymentMethod[]).map((m) => ({
            value: m,
            label: PAYMENT_METHOD[m],
          }))}
        />
        <MultiSelect
          label="Paid"
          values={shared.paymentStatus}
          onChange={(v) => update({ paymentStatus: joinList(v) })}
          options={(Object.keys(PAYMENT_STATUS) as PaymentStatus[]).map((s) => ({
            value: s,
            label: PAYMENT_STATUS[s],
          }))}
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
      </Toolbar>
      {data && <ResultCount page={page} size={data.size} total={data.totalElements} noun="orders" />}
      <AdminOrdersTable
        orders={data?.content}
        loading={isLoading}
        fetching={isFetching && !isLoading}
        sort={sort}
        onSort={(key) => update({ sort: formatSort(toggleSort(sort, key)) })}
      />
      {data && (
        <div className="mt-4">
          <Pagination page={page} totalPages={data.totalPages} onPageChange={(p) => update({ page: p })} />
        </div>
      )}
    </>
  );
}

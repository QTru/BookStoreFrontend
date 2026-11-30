import { useEffect } from 'react';
import Pagination from '@/components/common/Pagination/Pagination';
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from '@/features/orders/orderLabels';
import { useGetAdminOrderCountsQuery, useGetAdminOrdersQuery } from '@/features/admin/services/adminApi';
import { useListParams } from '@/features/admin/hooks/useListParams';
import { formatSort, joinList, parseSort, splitList, toggleSort } from '@/features/admin/sorting';
import AdminOrdersTable from '@/features/admin/components/AdminOrdersTable/AdminOrdersTable';
import {
  DateRange,
  MultiSelect,
  ResultCount,
  SearchInput,
  Toolbar,
} from '@/features/admin/components/ListControls/ListControls';
import StatusChips from '@/features/admin/components/StatusChips/StatusChips';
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
      <StatusChips
        label="Order status"
        options={STATUSES.map((status) => ({
          value: status,
          label: ORDER_STATUS[status].label,
          count: counts?.[status],
        }))}
        selected={statuses}
        onChange={(next) => update({ status: joinList(next) })}
        totalCount={counts?.ALL}
      />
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
        <DateRange from={values.from} to={values.to} onChange={(range) => update(range)} />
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

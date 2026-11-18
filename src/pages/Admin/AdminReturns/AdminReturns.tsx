import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import Pagination from '@/components/common/Pagination/Pagination';
import { RETURN_BADGE } from '@/features/admin/adminLabels';
import { buttonClass } from '@/features/admin/adminStyles';
import { AdminPageHeader, Badge } from '@/features/admin/components/AdminUi/AdminUi';
import DataTable, { type Column } from '@/features/admin/components/DataTable/DataTable';
import { ResultCount, SearchInput, Toolbar } from '@/features/admin/components/ListControls/ListControls';
import ReturnDialog from '@/features/admin/components/ReturnDialog/ReturnDialog';
import StatusChips from '@/features/admin/components/StatusChips/StatusChips';
import { useListParams } from '@/features/admin/hooks/useListParams';
import { useGetAdminReturnCountsQuery, useGetAdminReturnsQuery } from '@/features/admin/services/adminApi';
import { formatSort, joinList, parseSort, splitList, toggleSort } from '@/features/admin/sorting';
import { formatDateTime } from '@/features/orders/orderLabels';
import { formatCurrency } from '@/utils/formatCurrency';
import type { AdminReturn } from '@/types/admin.types';
import type { RefundStatus } from '@/types/order.types';

const DEFAULTS = { q: '', status: '', sort: '' };
const STATUSES = Object.keys(RETURN_BADGE) as RefundStatus[];

/**
 * The customers' return requests, newest first unless sorted. Requested: approve or reject. Approved: once the
 * books arrive, put them back on the shelf or discard them, and mark the request refunded.
 */
export default function AdminReturns() {
  const { values, page, update } = useListParams(DEFAULTS);
  const statuses = splitList(values.status) as RefundStatus[];
  const { data, isLoading, isFetching } = useGetAdminReturnsQuery({
    q: values.q,
    status: statuses,
    sort: values.sort,
    page: page - 1,
  });
  const { data: counts } = useGetAdminReturnCountsQuery({ q: values.q });
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    document.title = 'Returns · Admin';
  }, []);

  const sort = parseSort(values.sort);
  const columns: Column<AdminReturn>[] = [
    {
      key: 'id',
      sortKey: 'id',
      header: 'ID',
      className: 'whitespace-nowrap',
      render: (r) => (
        <button type="button" onClick={() => setOpenId(r.id)} className="font-semibold text-forest hover:underline">
          #{r.id}
        </button>
      ),
    },
    {
      key: 'order',
      sortKey: 'order',
      header: 'Order',
      className: 'whitespace-nowrap',
      render: (r) => (
        <Link to={`/admin/orders/${r.orderCode}`} className="font-semibold hover:text-accent hover:underline">
          {r.orderCode}
        </Link>
      ),
    },
    { key: 'customer', sortKey: 'customer', header: 'Customer', className: 'min-w-36', render: (r) => r.customerName },
    {
      key: 'items',
      header: 'Books',
      className: 'whitespace-nowrap text-right',
      render: (r) => (
        <>
          {r.totalQuantity}
          <span className="block text-xs text-charcoal/60">
            {r.itemCount} {r.itemCount === 1 ? 'line' : 'lines'}
          </span>
        </>
      ),
    },
    { key: 'reason', header: 'Reason', className: 'min-w-40', render: (r) => r.reason },
    {
      key: 'amount',
      sortKey: 'amount',
      header: 'Refund',
      className: 'whitespace-nowrap text-right font-semibold',
      render: (r) => formatCurrency(r.amount),
    },
    {
      key: 'status',
      sortKey: 'status',
      header: 'Status',
      render: (r) => <Badge label={RETURN_BADGE[r.status].label} className={RETURN_BADGE[r.status].badge} />,
    },
    {
      key: 'requested',
      sortKey: 'requested',
      header: 'Requested',
      className: 'whitespace-nowrap',
      render: (r) => formatDateTime(r.requestedAt),
    },
    {
      key: 'resolved',
      sortKey: 'resolved',
      header: 'Closed',
      className: 'whitespace-nowrap',
      render: (r) => (r.resolvedAt ? formatDateTime(r.resolvedAt) : <span className="text-charcoal/30">—</span>),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'w-12 text-right',
      render: (r) => (
        <button
          type="button"
          onClick={() => setOpenId(r.id)}
          aria-label={`Open return request ${r.id}`}
          className={buttonClass.icon}
        >
          <Pencil size={16} />
        </button>
      ),
    },
  ];

  const filtered = values.q !== DEFAULTS.q || values.sort !== DEFAULTS.sort;
  return (
    <>
      <AdminPageHeader
        title="Returns"
        description="Return requests from customers of completed orders. Approve or reject; once the books arrive, restock or discard them and mark the request refunded."
      />
      <StatusChips
        label="Return status"
        options={STATUSES.map((status) => ({
          value: status,
          label: RETURN_BADGE[status].label,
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
          placeholder="Order code, customer name or email"
          label="Search return requests"
        />
      </Toolbar>
      {data && <ResultCount page={page} size={data.size} total={data.totalElements} noun="requests" />}
      <DataTable
        caption="Return requests"
        columns={columns}
        rows={data?.content}
        rowKey={(r) => r.id}
        loading={isLoading}
        fetching={isFetching && !isLoading}
        empty="No return request matches these filters."
        sort={sort}
        onSort={(key) => update({ sort: formatSort(toggleSort(sort, key)) })}
      />
      {data && (
        <div className="mt-4">
          <Pagination page={page} totalPages={data.totalPages} onPageChange={(p) => update({ page: p })} />
        </div>
      )}
      <ReturnDialog returnId={openId} onClose={() => setOpenId(null)} />
    </>
  );
}

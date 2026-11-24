import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, PackageCheck, TrendingUp, Users, type LucideIcon } from 'lucide-react';
import { formatCurrency } from '@/utils/formatCurrency';
import { ORDER_STATUS } from '@/features/orders/orderLabels';
import { FORMAT_LABELS } from '@/features/catalogue/catalogueLabels';
import { useGetAdminDashboardQuery } from '@/features/admin/services/adminApi';
import AdminOrdersTable from '@/features/admin/components/AdminOrdersTable/AdminOrdersTable';
import { AdminPageHeader, Panel } from '@/features/admin/components/AdminUi/AdminUi';
import type { OrderStatus } from '@/types/order.types';

const BAR: Record<OrderStatus, string> = {
  PENDING: 'bg-amber-400',
  CONFIRMED: 'bg-sky-400',
  PROCESSING: 'bg-sky-600',
  SHIPPING: 'bg-indigo-500',
  COMPLETED: 'bg-forest',
  CANCELLED: 'bg-charcoal/30',
};

function Kpi({
  icon: Icon,
  label,
  value,
  to,
  tone = 'text-forest',
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  to?: string;
  tone?: string;
}) {
  const body = (
    <>
      <Icon size={20} className={tone} aria-hidden="true" />
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-charcoal/60">{label}</p>
    </>
  );
  return to ? (
    <Link to={to} className="rounded-lg bg-white p-4 ring-1 ring-charcoal/10 transition-shadow hover:shadow-md">
      {body}
    </Link>
  ) : (
    <div className="rounded-lg bg-white p-4 ring-1 ring-charcoal/10">{body}</div>
  );
}

/** Back office home: today's figures, orders by status, latest orders, editions running low. */
export default function AdminDashboard() {
  const { data, isLoading } = useGetAdminDashboardQuery(undefined, { refetchOnMountOrArgChange: true });

  useEffect(() => {
    document.title = 'Dashboard · Admin';
  }, []);

  if (isLoading || !data) {
    return (
      <>
        <AdminPageHeader title="Dashboard" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-lg bg-charcoal/10" />
          ))}
        </div>
        <div className="mt-5 h-72 animate-pulse rounded-lg bg-charcoal/10" />
      </>
    );
  }

  const statuses = Object.keys(ORDER_STATUS) as OrderStatus[];
  const totalOrders = statuses.reduce((sum, s) => sum + (data.ordersByStatus[s] ?? 0), 0);
  const max = Math.max(1, ...statuses.map((s) => data.ordersByStatus[s] ?? 0));
  const month = new Intl.DateTimeFormat('en-GB', { month: 'long' }).format(new Date());

  return (
    <>
      <AdminPageHeader title="Dashboard" description="An overview of the store today." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Kpi icon={TrendingUp} label={`Revenue in ${month} (paid)`} value={formatCurrency(data.revenueThisMonth)} />
        <Kpi icon={PackageCheck} label="Orders today" value={data.ordersToday} to="/admin/orders" />
        <Kpi
          icon={Clock}
          label="Awaiting confirmation"
          value={data.pendingOrders}
          to="/admin/orders?status=PENDING"
          tone="text-amber-600"
        />
        <Kpi icon={Users} label="Customers" value={data.customers} to="/admin/accounts?role=CUSTOMER" />
        <Kpi
          icon={AlertTriangle}
          label="Editions low on stock"
          value={data.lowStockCount}
          tone={data.lowStockCount > 0 ? 'text-red-600' : 'text-forest'}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-5">
          <Panel
            title="Latest orders"
            actions={
              <Link to="/admin/orders" className="text-sm font-semibold text-forest hover:underline">
                All orders
              </Link>
            }
          >
            <AdminOrdersTable orders={data.recentOrders} />
          </Panel>
          <Panel title={`Orders by status (${totalOrders})`}>
            <ul className="space-y-2.5">
              {statuses.map((s) => {
                const n = data.ordersByStatus[s] ?? 0;
                return (
                  <li key={s}>
                    <Link
                      to={`/admin/orders?status=${s}`}
                      className="group grid grid-cols-[9rem_1fr_3rem] items-center gap-3 text-sm"
                    >
                      <span className="truncate text-charcoal/70 group-hover:text-accent">{ORDER_STATUS[s].label}</span>
                      <span className="h-2.5 overflow-hidden rounded-full bg-charcoal/5">
                        <span
                          className={`block h-full rounded-full ${BAR[s]}`}
                          style={{ width: `${(n / max) * 100}%` }}
                        />
                      </span>
                      <span className="text-right font-semibold tabular-nums">{n}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>

        <Panel title="Low on stock">
          {data.lowStock.length === 0 ? (
            <p className="text-sm text-charcoal/60">Every edition on sale is above its stock threshold.</p>
          ) : (
            <ul className="divide-y divide-charcoal/10 text-sm">
              {data.lowStock.map((item) => (
                <li key={item.variantId} className="flex items-center justify-between gap-3 py-2">
                  <Link to={`/admin/products/${item.bookId}`} className="min-w-0 hover:text-accent">
                    <span className="line-clamp-1 font-semibold">{item.title}</span>
                    <span className="block text-xs text-charcoal/50">
                      {FORMAT_LABELS[item.formatType]} · {item.sku}
                    </span>
                  </Link>
                  <span
                    className={`shrink-0 rounded px-2 py-0.5 text-xs font-bold ${
                      item.available <= 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                    }`}
                    title={`Threshold ${item.minStockThreshold}`}
                  >
                    {item.available <= 0 ? 'Sold out' : `${item.available} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {data.lowStockCount > data.lowStock.length && (
            <p className="mt-2 text-xs text-charcoal/50">
              Showing {data.lowStock.length} of {data.lowStockCount}.
            </p>
          )}
        </Panel>
      </div>
    </>
  );
}

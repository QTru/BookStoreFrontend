import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, PackageOpen } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { selectUser } from '@/features/auth/authSlice';
import Pagination from '@/components/common/Pagination/Pagination';
import { useGetMyOrdersQuery, useGetOrderCountsQuery } from '@/features/orders/services/orderApi';
import { ORDER_TABS } from '@/features/orders/orderLabels';
import OrderCard from '@/features/orders/components/OrderCard/OrderCard';
import type { OrderCounts } from '@/types/order.types';

const tabCount = (counts: OrderCounts | undefined, statuses: (keyof OrderCounts)[]) =>
  counts ? (statuses.length ? statuses.reduce((n, s) => n + counts[s], 0) : counts.ALL) : null;

/** My orders (behind ProtectedRoute): status tabs and paged order cards. Tab and page live in the URL. */
export default function Orders() {
  const user = useAppSelector(selectUser)!;
  const [params, setParams] = useSearchParams();
  const tab = ORDER_TABS.find((t) => t.key === params.get('status')) ?? ORDER_TABS[0]!;
  const page = Math.max(1, Number(params.get('page')) || 1);

  const { data: counts } = useGetOrderCountsQuery(user.id);
  const { data, isFetching, isLoading, error, refetch } = useGetMyOrdersQuery({
    accountId: user.id,
    statuses: tab.statuses,
    page: page - 1,
  });

  useEffect(() => {
    document.title = 'My orders · BookStore';
  }, []);

  // On narrow screens the tab strip scrolls: keep the selected tab in view (e.g. opened from a link).
  // Runs again once the counts arrive, since they widen the tabs.
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = tabsRef.current;
    const active = strip?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!strip || !active) return;
    const left = active.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + active.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollLeft = left - (strip.clientWidth - active.offsetWidth) / 2;
    }
  }, [tab.key, counts]);

  const go = (key: string, nextPage = 1) => {
    const next = new URLSearchParams();
    if (key !== 'all') next.set('status', key);
    if (nextPage > 1) next.set('page', String(nextPage));
    setParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/account" className="inline-flex items-center gap-1 text-sm text-charcoal/60 hover:text-accent">
        <ArrowLeft size={16} /> My account
      </Link>
      <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">My orders</h1>

      <div
        ref={tabsRef}
        role="tablist"
        aria-label="Filter orders by status"
        className="-mx-4 mt-5 overflow-x-auto px-4"
      >
        <div className="flex min-w-max gap-1 border-b border-charcoal/10">
          {ORDER_TABS.map((t) => {
            const active = t.key === tab.key;
            const n = tabCount(counts, t.statuses);
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => go(t.key)}
                className={`-mb-px flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold ${
                  active ? 'border-accent text-accent' : 'border-transparent text-charcoal/60 hover:text-charcoal'
                }`}
              >
                {t.label}
                {n !== null && (
                  <span
                    className={`rounded-full px-1.5 text-xs ${active ? 'bg-accent text-white' : 'bg-charcoal/10 text-charcoal/60'}`}
                  >
                    {n}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5" aria-busy={isFetching}>
        {isLoading ? (
          <ul className="space-y-4">
            {[0, 1, 2].map((i) => (
              <li key={i} className="h-48 animate-pulse rounded-lg bg-charcoal/10" />
            ))}
          </ul>
        ) : error ? (
          <div role="alert" className="flex items-center gap-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
            <span className="flex-1">{error.message}</span>
            <button type="button" onClick={() => void refetch()} className="font-semibold underline">
              Try again
            </button>
          </div>
        ) : !data || data.content.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-lg bg-white px-4 py-12 text-center ring-1 ring-charcoal/10">
            <PackageOpen size={40} className="text-forest/40" />
            <p className="font-semibold">{tab.key === 'all' ? 'You have no orders yet' : 'No orders here'}</p>
            <Link
              to="/catalogue"
              className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Browse books
            </Link>
          </div>
        ) : (
          <>
            <ul className={`space-y-4 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
              {data.content.map((order) => (
                <OrderCard key={order.orderCode} order={order} />
              ))}
            </ul>
            <div className="mt-6">
              <Pagination page={page} totalPages={data.totalPages} onPageChange={(p) => go(tab.key, p)} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Ban, BookOpenCheck, CircleCheck, PackageX, X } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { selectUser } from '@/features/auth/authSlice';
import { formatCurrency } from '@/utils/formatCurrency';
import { useGetMyOrderQuery } from '@/features/orders/services/orderApi';
import { PAYMENT_METHOD, PAYMENT_STATUS, formatDate, formatDateTime } from '@/features/orders/orderLabels';
import OrderStatusBadge from '@/features/orders/components/OrderStatusBadge/OrderStatusBadge';
import DeliveryProgress from '@/features/orders/components/DeliveryProgress/DeliveryProgress';
import OrderTimeline from '@/features/orders/components/OrderTimeline/OrderTimeline';
import ShipmentGroup, { ItemGroup } from '@/features/orders/components/ShipmentGroup/ShipmentGroup';
import OrderActions from '@/features/orders/components/OrderActions/OrderActions';
import type { OrderDetail as Order } from '@/types/order.types';

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg bg-white p-4 ring-1 ring-charcoal/10 sm:p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div
      className={`flex justify-between gap-3 ${strong ? 'border-t border-charcoal/10 pt-2 text-base font-bold' : ''}`}
    >
      <dt className={strong ? '' : 'text-charcoal/60'}>{label}</dt>
      <dd className={strong ? 'text-accent' : ''}>{value}</dd>
    </div>
  );
}

/** Lines grouped by package; digital lines in their own group; a cancelled order lists them plainly. */
function OrderItems({ order }: { order: Order }) {
  const byId = new Map(order.items.map((i) => [i.id, i]));
  const digital = order.items.filter((i) => i.formatType === 'EBOOK' || i.formatType === 'AUDIOBOOK');
  const unassigned = order.items.filter((i) => !digital.includes(i) && i.shipmentId === null);

  if (order.status === 'CANCELLED') {
    return <ItemGroup icon={<Ban size={18} />} title="Items" meta="This order was cancelled" items={order.items} />;
  }
  return (
    <>
      {order.shipments.map((s, i) => (
        <ShipmentGroup
          key={s.id}
          shipment={s}
          index={i + 1}
          count={order.shipments.length}
          items={s.itemIds.map((id) => byId.get(id)!).filter(Boolean)}
        />
      ))}
      {unassigned.length > 0 && <ItemGroup icon={<PackageX size={18} />} title="Not packed yet" items={unassigned} />}
      {digital.length > 0 && (
        <ItemGroup
          icon={<BookOpenCheck size={18} />}
          title="Digital items"
          meta={
            digital[0]!.deliveryState === 'DELIVERED'
              ? 'Available in your library'
              : 'Added to your library once the payment goes through'
          }
          items={digital}
        />
      )}
    </>
  );
}

/** Shown once after checkout (?status=placed) or the demo payment (?status=paid). */
function JustPlacedBanner({
  status,
  order,
  onClose,
}: {
  status: 'placed' | 'paid';
  order: Order;
  onClose: () => void;
}) {
  const digitalOnly = order.shippingAddress === null;
  const message =
    status === 'paid'
      ? digitalOnly
        ? 'Payment received. Your e-books are in your library.'
        : 'Payment received. We will confirm your order and prepare it for delivery.'
      : 'Thank you! Your order has been placed. We will confirm it shortly.';
  return (
    <div role="status" className="mt-3 flex items-start gap-3 rounded-lg bg-forest/10 p-4 text-sm text-forest">
      <CircleCheck size={20} className="mt-0.5 shrink-0" />
      <p className="flex-1">
        <span className="block font-semibold">{status === 'paid' ? 'Payment successful' : 'Order placed'}</span>
        {message}
      </p>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="rounded p-1 hover:bg-forest/10">
        <X size={16} />
      </button>
    </div>
  );
}

/** One order (behind ProtectedRoute): timeline, packages, amounts, payment and address. */
export default function OrderDetail() {
  const { code = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  // Read once, then dropped from the URL so a reload or a shared link does not show it again.
  const [justPlaced, setJustPlaced] = useState<'placed' | 'paid' | null>(() => {
    const status = searchParams.get('status');
    return status === 'placed' || status === 'paid' ? status : null;
  });
  useEffect(() => {
    if (searchParams.has('status')) setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);
  const user = useAppSelector(selectUser)!;
  const { data: order, isLoading, error, refetch } = useGetMyOrderQuery({ accountId: user.id, code });

  useEffect(() => {
    document.title = `Order ${code} · BookStore`;
  }, [code]);

  const back = (
    <Link to="/account/orders" className="inline-flex items-center gap-1 text-sm text-charcoal/60 hover:text-accent">
      <ArrowLeft size={16} /> My orders
    </Link>
  );

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl">
        {back}
        <div className="mt-4 h-24 animate-pulse rounded-lg bg-charcoal/10" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="h-80 animate-pulse rounded-lg bg-charcoal/10" />
          <div className="h-64 animate-pulse rounded-lg bg-charcoal/10" />
        </div>
      </div>
    );
  }
  if (error || !order) {
    const notFound = !!error && 'status' in error && error.status === 404;
    return (
      <div className="mx-auto max-w-5xl">
        {back}
        <div className="mt-6 flex flex-col items-center gap-3 rounded-lg bg-white px-4 py-12 text-center ring-1 ring-charcoal/10">
          <PackageX size={40} className="text-forest/40" />
          <p className="font-semibold">{notFound ? 'Order not found' : (error?.message ?? 'Something went wrong')}</p>
          {notFound ? (
            <p className="text-sm text-charcoal/60">There is no order {code} on your account.</p>
          ) : (
            <button type="button" onClick={() => void refetch()} className="text-sm font-semibold underline">
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  const address = order.shippingAddress;
  return (
    <div className="mx-auto max-w-5xl">
      {back}
      <header className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold sm:text-3xl">Order {order.orderCode}</h1>
          <p className="mt-1 text-sm text-charcoal/60">Placed {formatDateTime(order.createdAt)}</p>
          <div className="mt-2">
            <OrderStatusBadge status={order.status} itemCount={order.itemCount} deliveredCount={order.deliveredCount} />
          </div>
        </div>
        <div className="w-full max-w-64 sm:w-64">
          <DeliveryProgress status={order.status} itemCount={order.itemCount} deliveredCount={order.deliveredCount} />
        </div>
      </header>
      {justPlaced && <JustPlacedBanner status={justPlaced} order={order} onClose={() => setJustPlaced(null)} />}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-4">
          <OrderTimeline order={order} />
          <OrderItems order={order} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Panel title="Order summary">
            <dl className="space-y-1.5 text-sm">
              <Row
                label={`Subtotal (${order.totalQuantity} ${order.totalQuantity === 1 ? 'book' : 'books'})`}
                value={formatCurrency(order.subtotal)}
              />
              {order.voucherDiscount > 0 && <Row label="Voucher" value={`−${formatCurrency(order.voucherDiscount)}`} />}
              {address && (
                <Row label="Shipping" value={order.shippingFee > 0 ? formatCurrency(order.shippingFee) : 'Free'} />
              )}
              <Row label="Total" value={formatCurrency(order.total)} strong />
            </dl>
          </Panel>

          {order.payment && (
            <Panel title="Payment">
              <p className="text-sm">
                {PAYMENT_METHOD[order.payment.method]}
                {order.payment.provider && <span className="text-charcoal/60"> · {order.payment.provider}</span>}
              </p>
              <p
                className={`text-sm font-semibold ${order.payment.status === 'PAID' ? 'text-forest' : 'text-charcoal/60'}`}
              >
                {PAYMENT_STATUS[order.payment.status]}
                {order.payment.paidAt && (
                  <span className="font-normal text-charcoal/60"> · {formatDate(order.payment.paidAt)}</span>
                )}
              </p>
            </Panel>
          )}

          {address && (
            <Panel title="Delivery address">
              <address className="text-sm not-italic">
                <p className="font-semibold">{address.name}</p>
                <p className="text-charcoal/70">{address.phone}</p>
                <p className="mt-1 text-charcoal/70">
                  {address.addressLine}
                  <br />
                  {[address.ward, address.district, address.province].filter(Boolean).join(', ')}
                </p>
              </address>
            </Panel>
          )}

          {order.note && (
            <Panel title="Note">
              <p className="whitespace-pre-line break-words text-sm text-charcoal/70">{order.note}</p>
            </Panel>
          )}

          <OrderActions code={order.orderCode} status={order.status} paymentDueAt={order.paymentDueAt} />
        </aside>
      </div>
    </div>
  );
}

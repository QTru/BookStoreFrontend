import type { ReactNode } from 'react';
import { CheckCircle2, Package, Truck } from 'lucide-react';
import type { OrderLine, OrderShipment } from '@/types/order.types';
import { SHIPMENT_STATUS, formatDate } from '../../orderLabels';
import OrderItemRow from '../OrderItemRow/OrderItemRow';

interface ItemGroupProps {
  icon: ReactNode;
  title: string;
  meta?: ReactNode;
  badge?: ReactNode;
  items: OrderLine[];
}

/** A titled block of order lines (one package, the digital items, or the lines of a cancelled order). */
export function ItemGroup({ icon, title, meta, badge, items }: ItemGroupProps) {
  return (
    <section className="rounded-lg bg-white p-4 ring-1 ring-charcoal/10 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <span className="mt-0.5 text-forest">{icon}</span>
          <div className="min-w-0">
            <h3 className="font-semibold">{title}</h3>
            {meta && <p className="text-xs text-charcoal/60">{meta}</p>}
          </div>
        </div>
        {badge}
      </div>
      <ul className="mt-2 divide-y divide-charcoal/10">
        {items.map((item) => (
          <OrderItemRow key={item.id} item={item} />
        ))}
      </ul>
    </section>
  );
}

const BADGE = {
  PREPARING: 'bg-amber-100 text-amber-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-forest/10 text-forest',
};

interface ShipmentGroupProps {
  shipment: OrderShipment;
  /** 1-based position and number of packages in the order. */
  index: number;
  count: number;
  items: OrderLine[];
}

/** One package: carrier, tracking code, dates and the lines it carries. */
export default function ShipmentGroup({ shipment, index, count, items }: ShipmentGroupProps) {
  const meta = [
    shipment.carrier && `${shipment.carrier}${shipment.trackingCode ? ` · ${shipment.trackingCode}` : ''}`,
    shipment.shippedAt && `Shipped ${formatDate(shipment.shippedAt)}`,
    shipment.deliveredAt && `Delivered ${formatDate(shipment.deliveredAt)}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const Icon = shipment.status === 'DELIVERED' ? CheckCircle2 : shipment.status === 'SHIPPED' ? Truck : Package;
  return (
    <ItemGroup
      icon={<Icon size={18} />}
      title={count > 1 ? `Package ${index} of ${count}` : 'Package'}
      meta={meta || 'Not handed to a carrier yet'}
      badge={
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE[shipment.status]}`}>
          {SHIPMENT_STATUS[shipment.status]}
        </span>
      }
      items={items}
    />
  );
}

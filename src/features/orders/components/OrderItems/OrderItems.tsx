import { Link } from 'react-router-dom';
import { Ban, BookOpenCheck, PackageX } from 'lucide-react';
import ShipmentGroup, { ItemGroup } from '../ShipmentGroup/ShipmentGroup';
import type { OrderDetail as Order } from '@/types/order.types';

/** Lines grouped by package; digital lines in their own group; a cancelled order lists them plainly. */
export default function OrderItems({ order }: { order: Order }) {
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
            digital[0]!.deliveryState === 'DELIVERED' ? (
              <>
                Available in{' '}
                <Link to="/account/library" className="font-semibold text-accent hover:underline">
                  your library
                </Link>
              </>
            ) : (
              'Added to your library once the payment goes through'
            )
          }
          items={digital}
        />
      )}
    </>
  );
}

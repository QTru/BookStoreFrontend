import { CheckCircle2, MapPin, Pencil, Phone, Trash2 } from 'lucide-react';
import type { Address } from '@/types/account.types';
import { formatArea } from '../../addressValidation';

interface AddressCardProps {
  address: Address;
  onEdit: () => void;
  onDelete: () => void;
  onMakeDefault: () => void;
}

/** One address-book entry; the default one is outlined and labelled, the others offer "Set as default". */
export default function AddressCard({ address, onEdit, onDelete, onMakeDefault }: AddressCardProps) {
  return (
    <li
      className={`flex flex-col rounded-lg p-4 ${
        address.isDefault ? 'bg-forest/5 ring-2 ring-forest' : 'ring-1 ring-charcoal/15'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 break-words font-semibold">{address.recipientName}</p>
        {address.isDefault && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-forest px-2 py-0.5 text-xs font-semibold text-paper">
            <CheckCircle2 size={12} /> Default
          </span>
        )}
      </div>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-charcoal/70">
        <Phone size={14} className="shrink-0" /> {address.phone}
      </p>
      <p className="mt-1 flex items-start gap-1.5 text-sm text-charcoal/70">
        <MapPin size={14} className="mt-0.5 shrink-0" />
        <span className="min-w-0 break-words">
          {address.addressLine}
          <br />
          {formatArea(address)}
        </span>
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-sm font-semibold">
        {!address.isDefault && (
          <button
            type="button"
            onClick={onMakeDefault}
            className="mr-auto rounded-md border border-forest/40 px-3 py-1.5 text-forest hover:bg-forest hover:text-paper"
          >
            Set as default
          </button>
        )}
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit address of ${address.recipientName}`}
          className={`flex items-center gap-1 text-charcoal/70 hover:text-accent ${address.isDefault ? 'ml-auto' : ''}`}
        >
          <Pencil size={14} /> Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete address of ${address.recipientName}`}
          className="flex items-center gap-1 text-charcoal/70 hover:text-red-600"
        >
          <Trash2 size={14} /> Delete
        </button>
      </div>
    </li>
  );
}

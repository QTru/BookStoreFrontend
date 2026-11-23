import { useState } from 'react';
import { MapPinned, Plus } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import type { QueryError } from '@/services/axiosBaseQuery';
import type { AuthUser } from '@/types/auth.types';
import type { Address, AddressInput } from '@/types/account.types';
import {
  useAddAddressMutation,
  useDeleteAddressMutation,
  useGetAddressesQuery,
  useSetDefaultAddressMutation,
  useUpdateAddressMutation,
} from '../../services/accountApi';
import { usePasswordConfirmation } from '../../hooks/usePasswordConfirmation';
import SectionCard from '../SectionCard/SectionCard';
import AddressCard from '../AddressCard/AddressCard';
import { formatArea } from '../../addressValidation';
import AddressFormDialog from '../AddressFormDialog/AddressFormDialog';

/** Matches AddressService.MAX_ADDRESSES on the backend. */
const MAX_ADDRESSES = 10;

/**
 * Address book as a grid of cards: the default address first (outlined), "Set as default" on the
 * others, and an "Add new address" tile at the end. Every change asks for the current password.
 */
export default function AddressBook({ user }: { user: AuthUser }) {
  const dispatch = useAppDispatch();
  const { data: addresses = [], isLoading, error, refetch } = useGetAddressesQuery(user.id);
  const [addAddress] = useAddAddressMutation();
  const [updateAddress] = useUpdateAddressMutation();
  const [setDefaultAddress] = useSetDefaultAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();
  const { ask, dialog } = usePasswordConfirmation();

  /** undefined: form closed; null: adding; an address: editing it. */
  const [editing, setEditing] = useState<Address | null | undefined>(undefined);
  const toast = (message: string, tone: 'info' | 'warning' = 'info') => dispatch(showToast({ message, tone }));
  const provinces = [...new Set(addresses.map((a) => a.province))];
  const full = addresses.length >= MAX_ADDRESSES;

  const handleSubmit = (input: AddressInput, showError: (error: QueryError) => void) => {
    const target = editing;
    ask({
      title: target ? 'Save address changes' : 'Add a new address',
      confirmLabel: target ? 'Save address' : 'Add address',
      run: async (currentPassword) => {
        if (target) await updateAddress({ ...input, id: target.id, currentPassword }).unwrap();
        else await addAddress({ ...input, currentPassword }).unwrap();
        setEditing(undefined);
        toast(target ? 'Address updated.' : 'Address added.');
      },
      onError: showError,
    });
  };

  const makeDefault = (address: Address) =>
    ask({
      title: `Make "${address.addressLine}" your default address`,
      confirmLabel: 'Set as default',
      run: async (currentPassword) => {
        await setDefaultAddress({ id: address.id, currentPassword }).unwrap();
        toast('Default address updated.');
      },
      onError: (e) => toast(e.message, 'warning'),
    });

  const remove = (address: Address) =>
    ask({
      title: `Delete "${address.addressLine}, ${formatArea(address)}"`,
      confirmLabel: 'Delete address',
      danger: true,
      run: async (currentPassword) => {
        await deleteAddress({ id: address.id, currentPassword }).unwrap();
        toast(
          address.isDefault && addresses.length > 1
            ? 'Address deleted. Your newest address is now the default.'
            : 'Address deleted.',
        );
      },
      onError: (e) => toast(e.message, 'warning'),
    });

  return (
    <SectionCard
      id="addresses"
      title="Address book"
      subtitle={`Your default address is used first at checkout. Up to ${MAX_ADDRESSES} addresses.`}
    >
      {isLoading ? (
        <ul className="grid gap-4 sm:grid-cols-2" aria-busy="true">
          {[0, 1].map((i) => (
            <li key={i} className="h-40 animate-pulse rounded-lg bg-charcoal/10" />
          ))}
        </ul>
      ) : error ? (
        <div role="alert" className="flex items-center gap-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
          <span className="flex-1">{error.message}</span>
          <button type="button" onClick={() => void refetch()} className="font-semibold underline">
            Try again
          </button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={() => setEditing(address)}
              onDelete={() => remove(address)}
              onMakeDefault={() => makeDefault(address)}
            />
          ))}
          <li>
            <button
              type="button"
              onClick={() => setEditing(null)}
              disabled={full}
              className="flex h-full min-h-40 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-charcoal/20 p-4 text-sm font-semibold text-charcoal/60 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:hover:border-charcoal/20 disabled:hover:text-charcoal/60"
            >
              {addresses.length === 0 ? <MapPinned size={28} /> : <Plus size={28} />}
              {full
                ? `Address book full (${MAX_ADDRESSES})`
                : addresses.length === 0
                  ? 'No saved addresses yet. Add one'
                  : 'Add new address'}
            </button>
          </li>
        </ul>
      )}

      <AddressFormDialog
        open={editing !== undefined}
        address={editing ?? null}
        defaults={{ recipientName: user.fullName, phone: user.phone ?? '' }}
        isFirst={addresses.length === 0}
        provinces={provinces}
        onClose={() => setEditing(undefined)}
        onSubmit={handleSubmit}
      />
      {dialog}
    </SectionCard>
  );
}

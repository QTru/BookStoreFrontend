import { useId } from 'react';
import { MapPin, Plus } from 'lucide-react';
import Checkbox from '@/components/common/Checkbox/Checkbox';
import FormField from '@/features/auth/components/FormField/FormField';
import { MAX_ADDRESSES, formatArea, type AddressErrors, type AddressField } from '@/features/account/addressValidation';
import type { Address } from '@/types/account.types';
import type { ShippingAddressInput } from '@/types/checkout.types';
import CheckoutSection from '../CheckoutSection/CheckoutSection';

/** A saved address (its id) or the one typed below for this order. */
export type AddressChoice = number | 'new';

interface AddressSectionProps {
  addresses: Address[];
  loading: boolean;
  choice: AddressChoice | null;
  onChoose: (choice: AddressChoice) => void;
  form: ShippingAddressInput;
  errors: AddressErrors;
  onField: (field: AddressField, value: string) => void;
  /** Save the typed address in the address book too (asks for the password). */
  saveToBook: boolean;
  onSaveToBook: (save: boolean) => void;
  /** The address book is full: the typed address can only be used for this order. */
  bookFull: boolean;
  /** Shown above the list, e.g. "Choose a delivery address". */
  error: string | null;
}

const optionClass = (selected: boolean) =>
  `flex cursor-pointer items-start gap-3 rounded-lg border-2 p-3 transition-colors ${
    selected ? 'border-forest bg-forest/5' : 'border-charcoal/15 hover:border-forest/50'
  }`;

/**
 * Where to deliver: the saved addresses (default preselected) or another address typed for this
 * order only. Shown only when a physical book is ordered.
 */
export default function AddressSection(props: AddressSectionProps) {
  const { addresses, loading, choice, onChoose, error } = props;
  const name = useId();

  return (
    <CheckoutSection step={1} icon={MapPin} title="Delivery address">
      {error && (
        <p role="alert" className="mb-3 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-charcoal/10" />
          ))}
        </div>
      ) : (
        <fieldset className="space-y-2">
          <legend className="sr-only">Delivery address</legend>
          {addresses.map((address) => (
            <label key={address.id} className={optionClass(choice === address.id)}>
              <input
                type="radio"
                name={name}
                checked={choice === address.id}
                onChange={() => onChoose(address.id)}
                className="mt-1 accent-forest"
              />
              <span className="min-w-0 text-sm">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold">{address.recipientName}</span>
                  <span className="text-charcoal/60">{address.phone}</span>
                  {address.isDefault && (
                    <span className="rounded bg-forest/10 px-1.5 py-0.5 text-xs font-semibold text-forest">
                      Default
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-charcoal/70">
                  {address.addressLine}, {formatArea(address)}
                </span>
              </span>
            </label>
          ))}

          <div className={`${optionClass(choice === 'new')} flex-col !items-stretch`}>
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="radio"
                name={name}
                checked={choice === 'new'}
                onChange={() => onChoose('new')}
                className="accent-forest"
              />
              <Plus size={16} className="text-forest" aria-hidden="true" />
              <span className="text-sm font-semibold">
                {addresses.length === 0 ? 'Enter a delivery address' : 'Deliver to another address'}
              </span>
            </label>
            {choice === 'new' && <NewAddressForm {...props} />}
          </div>
        </fieldset>
      )}
    </CheckoutSection>
  );
}

function NewAddressForm({ form, errors, onField, saveToBook, onSaveToBook, bookFull }: AddressSectionProps) {
  const set = (field: AddressField) => (event: { target: { value: string } }) => onField(field, event.target.value);
  return (
    <div className="mt-3 space-y-4 border-t border-charcoal/10 pt-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Recipient name"
          autoComplete="name"
          value={form.recipientName}
          onChange={set('recipientName')}
          error={errors.recipientName}
        />
        <FormField
          label="Phone"
          type="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={set('phone')}
          error={errors.phone}
        />
      </div>
      <FormField
        label="Street address"
        autoComplete="street-address"
        placeholder="House number, street"
        value={form.addressLine}
        onChange={set('addressLine')}
        error={errors.addressLine}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Ward / commune"
          placeholder="e.g. Phường Bến Nghé"
          value={form.ward}
          onChange={set('ward')}
          error={errors.ward}
        />
        <FormField
          label="District"
          optional
          placeholder="e.g. Quận 1"
          value={form.district}
          onChange={set('district')}
          error={errors.district}
        />
      </div>
      <FormField
        label="Province / city"
        autoComplete="address-level1"
        placeholder="e.g. Thành phố Hồ Chí Minh"
        value={form.province}
        onChange={set('province')}
        error={errors.province}
      />
      {bookFull ? (
        <p className="text-xs text-charcoal/50">
          Your address book is full ({MAX_ADDRESSES} addresses), so this address is used for this order only.
        </p>
      ) : (
        <div>
          <Checkbox checked={saveToBook} onChange={onSaveToBook}>
            Save to my address book
          </Checkbox>
          <p className="ml-6 text-xs text-charcoal/50">
            {saveToBook
              ? 'You will be asked for your password when you place the order.'
              : 'Otherwise it is used for this order only.'}
          </p>
        </div>
      )}
    </div>
  );
}

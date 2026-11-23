import { useId, useState, type SubmitEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import Modal from '@/components/common/Modal/Modal';
import Checkbox from '@/components/common/Checkbox/Checkbox';
import type { QueryError } from '@/services/axiosBaseQuery';
import type { Address, AddressInput } from '@/types/account.types';
import FormField from '@/features/auth/components/FormField/FormField';
import { validateAddress, type AddressErrors, type AddressField } from '../../addressValidation';

interface AddressFormDialogProps {
  open: boolean;
  /** The address being edited; null adds a new one. */
  address: Address | null;
  /** Prefill for a new address (the account holder's name and phone). */
  defaults: Pick<AddressInput, 'recipientName' | 'phone'>;
  /** The first address always becomes the default. */
  isFirst: boolean;
  /** Provinces already in the book, offered as suggestions. */
  provinces: string[];
  onClose: () => void;
  /**
   * Validated input: the caller asks for the password and saves. It calls back with an error to
   * show (on a field when the server names one).
   */
  onSubmit: (input: AddressInput, showError: (error: QueryError) => void) => void;
}

const toInput = (address: Address): AddressInput => ({
  recipientName: address.recipientName,
  phone: address.phone,
  province: address.province,
  district: address.district ?? '',
  ward: address.ward,
  addressLine: address.addressLine,
  makeDefault: address.isDefault,
});

export default function AddressFormDialog(props: AddressFormDialogProps) {
  const { open, address, onClose } = props;
  return (
    <Modal
      open={open}
      title={address ? 'Edit address' : 'Add a new address'}
      description="Used for delivery; you can pick another address at checkout."
      onClose={onClose}
      size="max-w-lg"
    >
      {/* Remounted per opening, so the form starts from the right values. */}
      {open && <AddressForm key={address?.id ?? 'new'} {...props} />}
    </Modal>
  );
}

function AddressForm({ address, defaults, isFirst, provinces, onClose, onSubmit }: AddressFormDialogProps) {
  const listId = useId();
  const [form, setForm] = useState<AddressInput>(() =>
    address
      ? toInput(address)
      : { ...defaults, province: '', district: '', ward: '', addressLine: '', makeDefault: isFirst },
  );
  const [errors, setErrors] = useState<AddressErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const lockedDefault = isFirst || !!address?.isDefault;

  const set = (field: AddressField) => (event: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [field]: event.target.value }));
    setErrors((e) => ({ ...e, [field]: null }));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validateAddress(form);
    setErrors(next);
    setBanner(null);
    if (Object.values(next).some(Boolean)) return;
    onSubmit(form, (error) => {
      if (error.parameter && error.parameter in form) setErrors({ [error.parameter as AddressField]: error.message });
      else setBanner(error.message);
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {banner && (
        <p role="alert" className="flex items-start gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {banner}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Recipient name"
          autoComplete="name"
          autoFocus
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
          hint="Leave empty for addresses under the new two-level units."
        />
      </div>
      <FormField
        label="Province / city"
        autoComplete="address-level1"
        placeholder="e.g. Thành phố Hồ Chí Minh"
        list={listId}
        value={form.province}
        onChange={set('province')}
        error={errors.province}
      />
      <datalist id={listId}>
        {provinces.map((province) => (
          <option key={province} value={province} />
        ))}
      </datalist>

      <div>
        <Checkbox
          checked={lockedDefault || form.makeDefault}
          onChange={(checked) => setForm((f) => ({ ...f, makeDefault: checked }))}
          className={lockedDefault ? 'pointer-events-none opacity-70' : ''}
        >
          Set as default address
        </Checkbox>
        {lockedDefault && (
          <p className="ml-6 text-xs text-charcoal/50">
            {isFirst
              ? 'Your first address is always the default.'
              : 'This is your default address. To change it, set another address as default.'}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-4 py-2.5 text-sm font-semibold text-charcoal/70 hover:bg-charcoal/5"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          {address ? 'Save address' : 'Add address'}
        </button>
      </div>
    </form>
  );
}

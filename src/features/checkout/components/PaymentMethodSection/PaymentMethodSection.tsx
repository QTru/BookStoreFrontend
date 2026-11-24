import { useId } from 'react';
import { Banknote, CreditCard, Landmark, Wallet, type LucideIcon } from 'lucide-react';
import { PAYMENT_METHOD } from '@/features/orders/orderLabels';
import type { PaymentMethod } from '@/types/order.types';
import CheckoutSection from '../CheckoutSection/CheckoutSection';

const OPTIONS: { value: PaymentMethod; icon: LucideIcon; detail: string }[] = [
  { value: 'COD', icon: Banknote, detail: 'Pay the courier when your books arrive.' },
  { value: 'BANK_TRANSFER', icon: Landmark, detail: 'Transfer from your bank app (VietQR).' },
  { value: 'E_WALLET', icon: Wallet, detail: 'MoMo, ZaloPay or VNPay.' },
  { value: 'CARD', icon: CreditCard, detail: 'Visa, Mastercard or JCB.' },
];

interface PaymentMethodSectionProps {
  step: number;
  /** What the server allows for this order (no cash on delivery for e-books only). */
  allowed: PaymentMethod[];
  value: PaymentMethod | null;
  onChange: (method: PaymentMethod) => void;
  /** The order has e-books / audiobooks (they unlock once paid). */
  hasDigital: boolean;
}

export default function PaymentMethodSection({
  step,
  allowed,
  value,
  onChange,
  hasDigital,
}: PaymentMethodSectionProps) {
  const name = useId();
  return (
    <CheckoutSection step={step} icon={CreditCard} title="Payment method">
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Payment method</legend>
        {OPTIONS.map(({ value: method, icon: Icon, detail }) => {
          const enabled = allowed.includes(method);
          const selected = value === method;
          return (
            <label
              key={method}
              className={`flex items-start gap-3 rounded-lg border-2 p-3 transition-colors ${
                !enabled
                  ? 'cursor-not-allowed border-charcoal/10 opacity-60'
                  : selected
                    ? 'cursor-pointer border-forest bg-forest/5'
                    : 'cursor-pointer border-charcoal/15 hover:border-forest/50'
              }`}
            >
              <input
                type="radio"
                name={name}
                checked={selected}
                disabled={!enabled}
                onChange={() => onChange(method)}
                className="mt-1 accent-forest"
              />
              <Icon size={20} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" />
              <span className="min-w-0 text-sm">
                <span className="flex items-center gap-2 font-semibold">
                  {PAYMENT_METHOD[method]}
                  {method !== 'COD' && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      Demo
                    </span>
                  )}
                </span>
                <span className="block text-charcoal/60">
                  {enabled ? detail : 'Not available for orders with only e-books or audiobooks.'}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>
      {value && value !== 'COD' && (
        <p className="mt-3 text-xs text-charcoal/50">
          Online payments are simulated in this demo: no money is taken. You will confirm the payment on the next page.
        </p>
      )}
      {value === 'COD' && hasDigital && (
        <p className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-800">
          The e-books in this order unlock in your library once you have paid on delivery. Pay online to read them right
          away.
        </p>
      )}
    </CheckoutSection>
  );
}

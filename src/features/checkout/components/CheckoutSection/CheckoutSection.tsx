import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

/** A numbered panel of the checkout page ("1 Delivery address", "2 Payment"...). */
export default function CheckoutSection({
  step,
  icon: Icon,
  title,
  children,
}: {
  step: number;
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`checkout-step-${step}`}
      className="rounded-lg bg-white p-4 ring-1 ring-charcoal/10 sm:p-5"
    >
      <h2 id={`checkout-step-${step}`} className="mb-4 flex items-center gap-2 font-serif text-lg font-bold">
        <span className="flex size-7 items-center justify-center rounded-full bg-forest text-sm font-semibold text-white">
          {step}
        </span>
        <Icon size={18} className="text-forest" aria-hidden="true" />
        {title}
      </h2>
      {children}
    </section>
  );
}

import { useState } from 'react';
import { Combine, Laptop, UserRound, type LucideIcon } from 'lucide-react';
import Modal from '@/components/common/Modal/Modal';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { MergeStrategy } from '@/types/cart.types';
import { mergeChosen, selectMergePrompt, type CartSnapshot } from '../../cartSlice';

const describe = ({ lines, voucherCode }: CartSnapshot) => {
  const copies = lines.reduce((sum, l) => sum + l.quantity, 0);
  const titles = `${lines.length} ${lines.length === 1 ? 'title' : 'titles'}, ${copies} ${copies === 1 ? 'item' : 'items'}`;
  return voucherCode ? `${titles} · voucher ${voucherCode}` : titles;
};

/**
 * Shown after logging in when this browser had a guest cart and the account already had a different
 * saved cart. Merging is preselected; closing the dialog (Esc, ×) merges too, so nothing is lost.
 */
export default function CartMergeDialog() {
  const dispatch = useAppDispatch();
  const prompt = useAppSelector(selectMergePrompt);
  const [choice, setChoice] = useState<MergeStrategy>('MERGE');

  if (!prompt) return null;

  const options: { value: MergeStrategy; icon: LucideIcon; title: string; detail: string }[] = [
    {
      value: 'MERGE',
      icon: Combine,
      title: 'Combine both carts',
      detail: 'Quantities are added up (within stock). The voucher saving you the most is kept.',
    },
    { value: 'LOCAL', icon: Laptop, title: 'Use the cart from this device', detail: describe(prompt.guest) },
    { value: 'SERVER', icon: UserRound, title: 'Use the cart saved in your account', detail: describe(prompt.server) },
  ];

  const confirm = (strategy: MergeStrategy) => {
    dispatch(mergeChosen(strategy));
    setChoice('MERGE');
  };

  return (
    <Modal
      open
      title="You have two carts"
      description={
        <>
          This device: {describe(prompt.guest)}. Your account: {describe(prompt.server)}.
        </>
      }
      onClose={() => confirm('MERGE')}
    >
      <fieldset>
        <legend className="sr-only">Which cart do you want to keep?</legend>
        <div className="space-y-2">
          {options.map(({ value, icon: Icon, title, detail }) => (
            <label
              key={value}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-3 transition-colors ${
                choice === value ? 'border-forest bg-forest/5' : 'border-charcoal/15 hover:border-forest/50'
              }`}
            >
              <input
                type="radio"
                name="cart-merge"
                value={value}
                checked={choice === value}
                onChange={() => setChoice(value)}
                className="mt-1 accent-forest"
              />
              <Icon size={20} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-charcoal/60">{detail}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-3 text-xs text-charcoal/50">
        E-books you already own are removed, and quantities are limited to what is in stock.
      </p>
      <button
        type="button"
        onClick={() => confirm(choice)}
        className="mt-4 w-full rounded-md bg-accent py-2.5 font-semibold text-white hover:opacity-90"
      >
        Continue
      </button>
    </Modal>
  );
}

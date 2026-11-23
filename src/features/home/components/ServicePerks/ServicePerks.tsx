import { Banknote, RotateCcw, ShieldCheck, Truck, type LucideIcon } from 'lucide-react';

const PERKS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Truck, title: 'Fast delivery', text: 'Shipped within 24 hours' },
  { icon: RotateCcw, title: 'Easy returns', text: '7 days for damaged copies' },
  { icon: Banknote, title: 'Cash on delivery', text: 'Pay when your books arrive' },
  { icon: ShieldCheck, title: 'Secure payment', text: 'Cards, transfer and e-wallets' },
];

export default function ServicePerks() {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {PERKS.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex items-center gap-3 rounded-lg bg-white p-3 ring-1 ring-charcoal/5">
          <span className="shrink-0 rounded-full bg-accent/10 p-2 text-accent">
            <Icon size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{title}</p>
            <p className="text-xs text-charcoal/60">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

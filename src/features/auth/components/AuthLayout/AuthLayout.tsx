import type { ReactNode } from 'react';
import { BookOpen, Heart, PackageCheck, Zap, type LucideIcon } from 'lucide-react';
import { APP_NAME } from '@/utils/constants';

const BENEFITS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Zap, title: 'Faster checkout', text: 'Your details are filled in for you.' },
  { icon: PackageCheck, title: 'Track your orders', text: 'Follow every parcel from our shelf to your door.' },
  { icon: Heart, title: 'Save books to your wishlist', text: 'Keep the titles you want to read next.' },
];

interface AuthLayoutProps {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
}

/** Two-column card for Log in / Sign up: brand panel on the left (desktop only), form on the right. */
export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-charcoal/10 md:grid-cols-[1fr_1.1fr]">
      <aside className="hidden flex-col justify-between gap-8 bg-forest p-8 text-paper md:flex">
        <div>
          <p className="flex items-center gap-2 font-serif text-2xl font-bold">
            <BookOpen className="text-accent" /> {APP_NAME}
          </p>
          <p className="mt-4 font-serif text-3xl font-bold leading-tight">Your next favourite read is waiting.</p>
        </div>
        <ul className="space-y-4">
          {BENEFITS.map(({ icon: Icon, title: benefit, text }) => (
            <li key={benefit} className="flex gap-3">
              <span className="mt-0.5 shrink-0 rounded-full bg-paper/10 p-2 text-accent">
                <Icon size={18} />
              </span>
              <span>
                <span className="block font-semibold">{benefit}</span>
                <span className="text-sm text-paper/70">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </aside>

      <section className="p-6 sm:p-8">
        <h1 className="font-serif text-3xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-charcoal/70">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </section>
    </div>
  );
}

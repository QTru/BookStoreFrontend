import type { ReactNode } from 'react';

interface SectionCardProps {
  /** Anchor for the account page's side navigation. */
  id: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}

/** A white card with a heading row; one per account-page section. */
export default function SectionCard({ id, title, subtitle, action, children }: SectionCardProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 rounded-lg bg-white p-5 ring-1 ring-charcoal/10 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={`${id}-title`} className="font-serif text-xl font-bold">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-sm text-charcoal/60">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

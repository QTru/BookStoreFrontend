import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  resultCount: number | null;
  children: ReactNode;
}

/** Mobile-only wrapper that slides the filter sidebar in from the left. */
export default function FilterDrawer({ open, onClose, resultCount, children }: FilterDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-charcoal/50 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
        inert={!open}
        className={`absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-paper shadow-xl transition-transform ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-charcoal/10 px-4 py-3">
          <h2 className="font-serif text-xl font-bold">Filters</h2>
          <button type="button" onClick={onClose} aria-label="Close filters" className="rounded p-1 hover:bg-forest/10">
            <X />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4">{children}</div>
        <div className="border-t border-charcoal/10 p-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-md bg-accent py-2.5 font-semibold text-white hover:opacity-90"
          >
            {resultCount === null ? 'Show results' : `Show ${resultCount} results`}
          </button>
        </div>
      </aside>
    </div>
  );
}

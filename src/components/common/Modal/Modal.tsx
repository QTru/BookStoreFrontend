import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Tailwind max-width class for the panel. */
  size?: 'max-w-sm' | 'max-w-md' | 'max-w-lg' | 'max-w-2xl';
}

/**
 * Centred dialog on the native <dialog> element: showModal() gives the top layer (a modal can open
 * over another one), focus trapping, Esc, and returns focus to the opener when it closes.
 */
export default function Modal({ open, title, description, onClose, children, size = 'max-w-md' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // React's autoFocus ran while the dialog was still closed, and showModal() would focus the
      // close button: start on the first field instead.
      dialog.querySelector<HTMLElement>('input, select, textarea')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Esc: let React state close it, so open and the DOM never disagree.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A click on the backdrop lands on the <dialog> element itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`m-auto w-[calc(100%-2rem)] ${size} rounded-xl bg-white p-0 text-charcoal shadow-2xl backdrop:bg-charcoal/50`}
    >
      {open && (
        <div className="max-h-[85vh] overflow-y-auto p-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 id={titleId} className="font-serif text-xl font-bold">
                {title}
              </h2>
              {description && <div className="mt-1 text-sm text-charcoal/60">{description}</div>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-1 shrink-0 p-1 text-charcoal/50 hover:text-charcoal"
            >
              <X size={20} />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

import { useId, type ReactNode, type TextareaHTMLAttributes } from 'react';

interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'> {
  label: string;
  error?: string | null;
  hint?: ReactNode;
  optional?: boolean;
}

/** Labelled <textarea>, styled and wired like FormField. */
export default function TextAreaField({ label, error, hint, optional, rows = 4, ...textarea }: TextAreaFieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-charcoal/50"> (optional)</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={`w-full resize-y rounded-md border bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent ${
          error ? 'border-red-400' : 'border-charcoal/20'
        }`}
        {...textarea}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <div id={`${id}-hint`} className="mt-1 text-xs text-charcoal/60">
            {hint}
          </div>
        )
      )}
    </div>
  );
}

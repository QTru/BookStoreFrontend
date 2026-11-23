import { useEffect, useRef, type ReactNode } from 'react';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Partially selected (some children of a parent are checked). */
  indeterminate?: boolean;
  children: ReactNode;
  className?: string;
}

export default function Checkbox({ checked, onChange, indeterminate = false, children, className = '' }: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // indeterminate is a DOM property only; it has no HTML attribute.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate && !checked;
  }, [indeterminate, checked]);

  return (
    <label className={`flex cursor-pointer items-center gap-2 py-1 text-sm hover:text-forest ${className}`}>
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 shrink-0 cursor-pointer accent-accent"
      />
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}

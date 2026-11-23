import { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  /** 0 lets "−" at 1 (or typing 0) report 0, e.g. to remove a cart line; shows a bin icon at 1. */
  min?: 0 | 1;
  disabled?: boolean;
  size?: 'md' | 'sm';
}

export default function QuantityStepper({
  value,
  max,
  onChange,
  min = 1,
  disabled = false,
  size = 'md',
}: QuantityStepperProps) {
  // Typed text is applied on blur / Enter, so clearing the field to type a new number does not commit "0".
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(Math.max(min, n), Math.max(1, max));
  const commitDraft = () => {
    if (draft === null) return;
    const n = Number.parseInt(draft, 10);
    setDraft(null);
    if (Number.isFinite(n) && n !== value) onChange(clamp(n));
  };

  const removes = min === 0 && value <= 1;
  const height = size === 'sm' ? 'h-9' : 'h-11';
  const buttonClass = `flex h-full w-9 items-center justify-center hover:bg-forest/10 disabled:opacity-30 ${size === 'sm' ? '' : 'sm:w-10'}`;

  return (
    <div className={`flex ${height} items-center rounded-md border border-charcoal/20 bg-white`}>
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled || value <= min}
        aria-label={removes ? 'Remove' : 'Decrease quantity'}
        className={`${buttonClass} ${removes ? 'text-red-600' : ''}`}
      >
        {removes ? <Trash2 size={15} /> : <Minus size={16} />}
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={draft ?? value}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commitDraft}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commitDraft();
        }}
        aria-label="Quantity"
        className="h-full w-12 border-x border-charcoal/20 text-center text-sm [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        className={buttonClass}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

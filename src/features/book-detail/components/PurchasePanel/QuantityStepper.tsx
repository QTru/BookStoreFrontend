import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export default function QuantityStepper({ value, max, onChange, disabled = false }: QuantityStepperProps) {
  const clamp = (n: number) => Math.min(Math.max(1, n), Math.max(1, max));

  return (
    <div className="flex h-11 items-center rounded-md border border-charcoal/20 bg-white">
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled || value <= 1}
        aria-label="Decrease quantity"
        className="flex h-full w-10 items-center justify-center hover:bg-forest/10 disabled:opacity-30"
      >
        <Minus size={16} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(clamp(Number(event.target.value) || 1))}
        aria-label="Quantity"
        className="h-full w-12 border-x border-charcoal/20 text-center text-sm [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        className="flex h-full w-10 items-center justify-center hover:bg-forest/10 disabled:opacity-30"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

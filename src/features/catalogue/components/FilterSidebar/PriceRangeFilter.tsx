import { useState, type SubmitEvent } from 'react';
import { PRICE_PRESETS } from '../../catalogueLabels';

interface PriceRangeFilterProps {
  min: number | null;
  max: number | null;
  onChange: (min: number | null, max: number | null) => void;
}

const toNumber = (value: string) => (value.trim() === '' ? null : Math.max(0, Number(value)));

// The parent remounts this (key = min-max) when the URL changes, which resets the draft inputs.
export default function PriceRangeFilter({ min, max, onChange }: PriceRangeFilterProps) {
  const [draftMin, setDraftMin] = useState(min?.toString() ?? '');
  const [draftMax, setDraftMax] = useState(max?.toString() ?? '');

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    let from = toNumber(draftMin);
    let to = toNumber(draftMax);
    if (from !== null && to !== null && from > to) [from, to] = [to, from];
    onChange(from, to);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {PRICE_PRESETS.map((preset) => {
          const active = preset.min === min && preset.max === max;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => (active ? onChange(null, null) : onChange(preset.min, preset.max))}
              aria-pressed={active}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                active ? 'border-forest bg-forest text-paper' : 'border-charcoal/20 hover:border-forest'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          step={1000}
          inputMode="numeric"
          value={draftMin}
          onChange={(event) => setDraftMin(event.target.value)}
          placeholder="Min ₫"
          aria-label="Minimum price"
          className="w-full min-w-0 rounded-md border border-charcoal/20 bg-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <span className="text-charcoal/40">–</span>
        <input
          type="number"
          min={0}
          step={1000}
          inputMode="numeric"
          value={draftMax}
          onChange={(event) => setDraftMax(event.target.value)}
          placeholder="Max ₫"
          aria-label="Maximum price"
          className="w-full min-w-0 rounded-md border border-charcoal/20 bg-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="submit"
          className="shrink-0 rounded-md bg-forest px-3 py-1.5 text-sm font-semibold text-paper hover:opacity-90"
        >
          Go
        </button>
      </form>
    </div>
  );
}

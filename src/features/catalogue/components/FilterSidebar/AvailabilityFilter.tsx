import { languageLabel } from '../../catalogueLabels';

interface AvailabilityFilterProps {
  inStockOnly: boolean;
  onSaleOnly: boolean;
  language: string | null;
  languages: string[];
  onInStockChange: (inStockOnly: boolean) => void;
  onSaleChange: (onSaleOnly: boolean) => void;
  onLanguageChange: (language: string | null) => void;
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
      {label}
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-5 w-9 shrink-0 rounded-full bg-charcoal/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-forest peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
      />
    </label>
  );
}

export default function AvailabilityFilter({
  inStockOnly,
  onSaleOnly,
  language,
  languages,
  onInStockChange,
  onSaleChange,
  onLanguageChange,
}: AvailabilityFilterProps) {
  return (
    <div className="space-y-4">
      <Toggle label="In stock only" checked={inStockOnly} onChange={onInStockChange} />
      <Toggle label="On sale only" checked={onSaleOnly} onChange={onSaleChange} />

      <fieldset>
        <legend className="mb-1 text-sm text-charcoal/60">Language</legend>
        <div className="flex flex-wrap gap-2">
          {[null, ...languages].map((code) => {
            const active = language === code;
            return (
              <button
                key={code ?? 'all'}
                type="button"
                onClick={() => onLanguageChange(code)}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                  active ? 'border-forest bg-forest text-paper' : 'border-charcoal/20 hover:border-forest'
                }`}
              >
                {code === null ? 'All' : languageLabel(code)}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

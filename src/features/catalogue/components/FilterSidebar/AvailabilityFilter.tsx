import { languageLabel } from '../../catalogueLabels';

interface AvailabilityFilterProps {
  inStockOnly: boolean;
  language: string | null;
  languages: string[];
  onInStockChange: (inStockOnly: boolean) => void;
  onLanguageChange: (language: string | null) => void;
}

export default function AvailabilityFilter({
  inStockOnly,
  language,
  languages,
  onInStockChange,
  onLanguageChange,
}: AvailabilityFilterProps) {
  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
        In stock only
        <input
          type="checkbox"
          role="switch"
          checked={inStockOnly}
          onChange={(event) => onInStockChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="relative h-5 w-9 shrink-0 rounded-full bg-charcoal/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-forest peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
        />
      </label>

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

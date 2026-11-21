import type { Variant } from '@/types/bookDetail.types';
import { formatCurrency } from '@/utils/formatCurrency';
import { FORMAT_LABELS } from '@/features/catalogue/catalogueLabels';

interface VariantSelectorProps {
  variants: Variant[];
  selectedId: number;
  onSelect: (variant: Variant) => void;
}

/** One button per edition with its price; out-of-stock editions stay selectable (to see details). */
export default function VariantSelector({ variants, selectedId, onSelect }: VariantSelectorProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">Format</legend>
      <div role="radiogroup" aria-label="Format" className="flex flex-wrap gap-2">
        {variants.map((variant) => {
          const selected = variant.id === selectedId;
          return (
            <button
              key={variant.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onSelect(variant)}
              className={`flex min-w-28 flex-col items-start rounded-lg border-2 px-3 py-2 text-left transition-colors ${
                selected ? 'border-forest bg-forest/5' : 'border-charcoal/15 bg-white hover:border-forest/50'
              }`}
            >
              <span className="text-sm font-semibold">{FORMAT_LABELS[variant.formatType]}</span>
              <span className="text-sm text-accent">{formatCurrency(variant.salePrice)}</span>
              {!variant.inStock && <span className="text-xs text-charcoal/50">Out of stock</span>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

import { useState } from 'react';
import Checkbox from '@/components/common/Checkbox/Checkbox';
import type { FacetOption } from '@/types/catalogue.types';

interface SearchableCheckListProps {
  label: string;
  options: FacetOption[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

const VISIBLE_COUNT = 5;

const normalize = (text: string) =>
  text.replace(/đ/gi, 'd').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Checkbox list for publishers / authors, with a search box once the list gets long. */
export default function SearchableCheckList({ label, options, selectedIds, onChange }: SearchableCheckListProps) {
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const filtered = options.filter((option) => normalize(option.name).includes(normalize(search.trim())));
  // Selected options first, so they never hide behind "Show more".
  const ordered = [...filtered].sort(
    (a, b) => Number(selectedIds.includes(b.id)) - Number(selectedIds.includes(a.id)),
  );
  const visible = showAll || search ? ordered : ordered.slice(0, VISIBLE_COUNT);

  const toggle = (id: number, checked: boolean) =>
    onChange(checked ? [...selectedIds, id] : selectedIds.filter((s) => s !== id));

  return (
    <div className="space-y-2">
      {options.length > VISIBLE_COUNT + 1 && (
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={`Search ${label.toLowerCase()}...`}
          aria-label={`Search ${label.toLowerCase()}`}
          className="w-full rounded-md border border-charcoal/20 bg-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        />
      )}

      <ul>
        {visible.map((option) => (
          <li key={option.id}>
            <Checkbox checked={selectedIds.includes(option.id)} onChange={(checked) => toggle(option.id, checked)}>
              {option.name}
            </Checkbox>
          </li>
        ))}
        {visible.length === 0 && <li className="py-1 text-sm text-charcoal/50">No matches</li>}
      </ul>

      {!search && ordered.length > VISIBLE_COUNT && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="text-sm font-semibold text-accent hover:underline"
        >
          {showAll ? 'Show less' : `Show ${ordered.length - VISIBLE_COUNT} more`}
        </button>
      )}
    </div>
  );
}

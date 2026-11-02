import { useEffect, useId, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';

/** Search box that reports its value 300 ms after typing stops (and at once on Enter or clear). */
export function SearchInput({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}) {
  const [text, setText] = useState(value);
  const [prev, setPrev] = useState(value);
  // The URL changed from outside (Back, a link): show it.
  if (value !== prev) {
    setPrev(value);
    setText(value);
  }

  useEffect(() => {
    if (text === value) return;
    const timer = window.setTimeout(() => onChange(text.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [text, value, onChange]);

  return (
    <div className="relative w-full sm:w-72">
      <label className="sr-only" htmlFor="admin-search">
        {label}
      </label>
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
      <input
        id="admin-search"
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onChange(text.trim());
        }}
        placeholder={placeholder}
        className="w-full rounded-md border border-charcoal/20 bg-white py-2 pl-9 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-accent [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          onClick={() => {
            setText('');
            onChange('');
          }}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-charcoal/40 hover:text-charcoal"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

/** Compact labelled select for list filters. */
export function FilterSelect<V extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: V;
  onChange: (value: V) => void;
  options: { value: V; label: string }[];
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-1.5">
      <label htmlFor={id} className="whitespace-nowrap text-xs font-semibold text-charcoal/60">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as V)}
        className={`rounded-md border bg-white px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent ${
          value ? 'border-forest/60 font-semibold text-forest' : 'border-charcoal/20'
        }`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Search and filters above a list; "Clear filters" when any is set. */
export function Toolbar({ children, active, onClear }: { children: ReactNode; active: boolean; onClear: () => void }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-white p-3 ring-1 ring-charcoal/10">
      {children}
      {active && (
        <button
          type="button"
          onClick={onClear}
          className="ml-auto text-sm font-semibold text-charcoal/60 underline hover:text-accent"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

/** "Showing 21–40 of 220 books". */
export function ResultCount({ page, size, total, noun }: { page: number; size: number; total: number; noun: string }) {
  if (total === 0) return null;
  const from = (page - 1) * size + 1;
  const to = Math.min(page * size, total);
  return (
    <p className="mb-2 text-xs text-charcoal/60" aria-live="polite">
      Showing {from}–{to} of {total} {noun}
    </p>
  );
}

import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  /** Extra classes for both the header and the cells (width, alignment, hide on mobile...). */
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string | number;
  loading: boolean;
  /** Shown when there are no rows (after loading). */
  empty: ReactNode;
  caption: string;
  /** Rows refreshing in the background: dimmed, still readable. */
  fetching?: boolean;
}

/**
 * Plain admin table: header row, skeleton rows while loading, an empty state, and a horizontal
 * scroll on narrow screens instead of squeezing the columns.
 */
export default function DataTable<T>({ columns, rows, rowKey, loading, empty, caption, fetching }: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-lg bg-white ring-1 ring-charcoal/10">
      <table className={`w-full min-w-[720px] text-left text-sm ${fetching ? 'opacity-60' : ''}`}>
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-charcoal/10 bg-charcoal/[0.03] text-xs uppercase tracking-wide text-charcoal/60">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={`px-3 py-2.5 font-semibold ${c.className ?? ''}`}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-charcoal/10">
          {loading
            ? Array.from({ length: 6 }, (_, i) => (
                <tr key={i}>
                  {columns.map((c) => (
                    <td key={c.key} className="px-3 py-3">
                      <div className="h-4 animate-pulse rounded bg-charcoal/10" />
                    </td>
                  ))}
                </tr>
              ))
            : rows?.map((row) => (
                <tr key={rowKey(row)} className="align-middle hover:bg-forest/[0.03]">
                  {columns.map((c) => (
                    <td key={c.key} className={`px-3 py-2.5 ${c.className ?? ''}`}>
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
      {!loading && rows?.length === 0 && (
        <div className="flex flex-col items-center gap-2 px-4 py-12 text-center text-sm text-charcoal/60">
          <Inbox size={32} className="text-forest/40" />
          {empty}
        </div>
      )}
    </div>
  );
}

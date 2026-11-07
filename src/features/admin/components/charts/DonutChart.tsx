import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartEmpty, ChartTooltip } from './ChartTooltip';

export interface Slice {
  key: string;
  label: string;
  value: number;
  color: string;
  /** Where the legend entry goes when clicked (optional). */
  to?: string;
}

/**
 * A donut with its legend beside it. The legend names every slice with its figure (colour is never the only
 * clue) and its entries can link to the matching list.
 */
export default function DonutChart({
  slices,
  format,
  centre,
  unit,
  ariaLabel,
}: {
  slices: Slice[];
  /** How a slice value is written in the tooltip and the legend. */
  format: (value: number) => string;
  /** Text in the hole (e.g. the total). */
  centre?: ReactNode;
  /** Noun for the share line of the tooltip, e.g. "orders". */
  unit?: string;
  ariaLabel: string;
}) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) return <ChartEmpty />;
  const drawn = slices.filter((s) => s.value > 0);

  return (
    <div className="grid h-full items-center justify-items-center gap-5 sm:grid-cols-2">
      <div className="relative size-48 shrink-0" role="img" aria-label={ariaLabel}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={drawn}
              dataKey="value"
              nameKey="label"
              innerRadius="62%"
              outerRadius="100%"
              paddingAngle={drawn.length > 1 ? 1.5 : 0}
              stroke="none"
              isAnimationActive={false}
            >
              {drawn.map((s) => (
                <Cell key={s.key} fill={s.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                const s = active ? (payload?.[0]?.payload as Slice | undefined) : undefined;
                if (!s) return null;
                return (
                  <ChartTooltip
                    title={s.label}
                    rows={[
                      { label: unit ?? 'Value', value: format(s.value), color: s.color },
                      { label: 'Share', value: `${((s.value / total) * 100).toFixed(1)}%` },
                    ]}
                  />
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        {centre && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            {centre}
          </div>
        )}
      </div>
      <ul className="w-full max-w-60 min-w-0 space-y-1 text-sm sm:w-52 sm:justify-self-center">
        {slices.map((s) => {
          const row = (
            <>
              <span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-charcoal/80">{s.label}</span>
                <span className="block text-xs tabular-nums text-charcoal/60">
                  <span className="font-semibold text-charcoal">{format(s.value)}</span> ·{' '}
                  {((s.value / total) * 100).toFixed(0)}%
                </span>
              </span>
            </>
          );
          return (
            <li key={s.key}>
              {s.to ? (
                <Link to={s.to} className="flex items-center gap-2 rounded px-1 py-0.5 hover:bg-charcoal/5">
                  {row}
                </Link>
              ) : (
                <div className="flex items-center gap-2 px-1 py-0.5">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

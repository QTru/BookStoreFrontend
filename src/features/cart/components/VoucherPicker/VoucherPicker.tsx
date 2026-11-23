import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AlertTriangle, Loader2, Tag, TicketPercent, X } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import type { Voucher } from '@/types/voucher.types';
import { formatCurrency } from '@/utils/formatCurrency';
import { normalizeText } from '@/utils/normalizeText';
import { applyVoucher, removeVoucher } from '../../cartSlice';
import { useGetVouchersQuery, useLazyLookupVoucherQuery } from '../../services/voucherApi';
import { describeVoucher, voucherEligibility, voucherValidUntil, type VoucherEligibility } from '../../voucherRules';
import type { AppliedVoucher } from '../../hooks/useAppliedVoucher';

interface VoucherPickerProps {
  /** Order subtotal the vouchers are checked against. */
  subtotal: number;
  applied: AppliedVoucher | null;
}

type Option = { voucher: Voucher; check: VoucherEligibility };

/**
 * Voucher code field with suggestions (ARIA combobox). Type a code or a campaign name; the list
 * shows vouchers that fit this order (best saving first) and, greyed out, those that do not yet.
 */
export default function VoucherPicker({ subtotal, applied }: VoucherPickerProps) {
  const dispatch = useAppDispatch();

  if (applied) {
    return <AppliedVoucherCard applied={applied} onRemove={() => dispatch(removeVoucher())} />;
  }
  return <VoucherCombobox subtotal={subtotal} onApply={(code) => dispatch(applyVoucher(code))} />;
}

function VoucherCombobox({ subtotal, onApply }: { subtotal: number; onApply: (code: string) => void }) {
  const { data: vouchers = [], isLoading } = useGetVouchersQuery();
  const [lookup, { isFetching: checking }] = useLazyLookupVoucherQuery();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const listId = `${id}-list`;

  // Matches by code or campaign name, ignoring case and accents; then split by eligibility.
  const { eligible, ineligible } = useMemo(() => {
    const needle = normalizeText(query.trim());
    const options: Option[] = vouchers
      .filter((v) => normalizeText(`${v.code} ${v.campaignName ?? ''}`).includes(needle))
      .map((voucher) => ({ voucher, check: voucherEligibility(voucher, subtotal) }));
    return {
      eligible: options.filter((o) => o.check.eligible).sort((a, b) => b.check.discount - a.check.discount),
      ineligible: options.filter((o) => !o.check.eligible),
    };
  }, [vouchers, query, subtotal]);

  // Close when clicking anywhere outside the field and its list.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const choose = (voucher: Voucher) => {
    onApply(voucher.code);
    setQuery('');
    setOpen(false);
    setError(null);
  };

  /** Apply / Enter with a typed code: use it when it fits, otherwise say why. */
  const submitTyped = async () => {
    const code = query.trim();
    if (!code) return;
    const known = vouchers.find((v) => v.code.toLowerCase() === code.toLowerCase());
    if (known) {
      const check = voucherEligibility(known, subtotal);
      if (check.eligible) choose(known);
      else setError(`${known.code}: ${check.reason}`);
      return;
    }
    // Not running now: ask the server, which also knows expired, upcoming and paused codes.
    const result = await lookup(code, true);
    if (result.data) {
      const check = voucherEligibility(result.data, subtotal);
      if (check.eligible) choose(result.data);
      else setError(`${result.data.code}: ${check.reason}`);
    } else {
      const notFound = result.error && 'status' in result.error && result.error.status === 404;
      setError(notFound ? `"${code}" is not a valid voucher code` : 'Could not check the code. Please try again.');
    }
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      if (eligible.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      // Greyed-out vouchers are skipped: only eligible ones can be highlighted.
      setActiveIndex((i) => (i + step + eligible.length) % eligible.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (open && eligible[activeIndex]) choose(eligible[activeIndex].voucher);
      else void submitTyped();
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  const optionId = (code: string) => `${id}-opt-${code}`;
  const activeOption = open ? eligible[activeIndex] : undefined;

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor={`${id}-input`} className="mb-1 flex items-center gap-1.5 text-sm font-semibold">
        <TicketPercent size={16} className="text-accent" /> Voucher
      </label>
      <div className="flex gap-2">
        <input
          id={`${id}-input`}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeOption ? optionId(activeOption.voucher.code) : undefined}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder="Enter a code or name"
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
            setError(null);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={`min-w-0 flex-1 rounded-md border bg-white px-3 py-2 text-sm uppercase placeholder:normal-case focus:outline-none focus:ring-2 focus:ring-accent ${
            error ? 'border-red-400' : 'border-charcoal/20'
          }`}
        />
        <button
          type="button"
          onClick={() => void submitTyped()}
          disabled={!query.trim() || checking}
          className="flex items-center gap-1 rounded-md bg-forest px-3 text-sm font-semibold text-paper hover:opacity-90 disabled:opacity-40"
        >
          {checking && <Loader2 size={14} className="animate-spin" />}
          Apply
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}

      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label="Vouchers"
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-80 overflow-y-auto rounded-lg bg-white py-1 shadow-xl ring-1 ring-charcoal/10"
        >
          {isLoading ? (
            <p className="px-3 py-4 text-center text-sm text-charcoal/50">Loading vouchers…</p>
          ) : eligible.length + ineligible.length === 0 ? (
            <p className="px-3 py-4 text-center text-sm text-charcoal/50">
              {query.trim() ? 'No matching voucher. Press Apply to check the code.' : 'No vouchers right now.'}
            </p>
          ) : (
            <>
              <OptionGroup id={`${id}-ok`} title="Available for this order" count={eligible.length}>
                {eligible.map((option, i) => (
                  <VoucherOption
                    key={option.voucher.code}
                    id={optionId(option.voucher.code)}
                    option={option}
                    best={i === 0}
                    active={i === activeIndex}
                    onHover={() => setActiveIndex(i)}
                    onChoose={() => choose(option.voucher)}
                  />
                ))}
              </OptionGroup>
              <OptionGroup id={`${id}-no`} title="Not eligible yet" count={ineligible.length}>
                {ineligible.map((option) => (
                  <VoucherOption key={option.voucher.code} id={optionId(option.voucher.code)} option={option} />
                ))}
              </OptionGroup>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function OptionGroup({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  if (count === 0) return null;
  return (
    <div role="group" aria-labelledby={id}>
      <p
        id={id}
        className="sticky top-0 bg-white px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-charcoal/50"
      >
        {title} ({count})
      </p>
      {children}
    </div>
  );
}

function VoucherOption({
  id,
  option,
  best = false,
  active = false,
  onHover,
  onChoose,
}: {
  id: string;
  option: Option;
  best?: boolean;
  active?: boolean;
  onHover?: () => void;
  onChoose?: () => void;
}) {
  const { voucher, check } = option;
  const disabled = !check.eligible;

  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      aria-disabled={disabled}
      // mousedown keeps focus in the input, so the list does not close before the click lands.
      onMouseDown={(event) => event.preventDefault()}
      onMouseEnter={onHover}
      onClick={disabled ? undefined : onChoose}
      className={`mx-1 flex gap-3 rounded-md px-2 py-2 ${
        disabled ? 'cursor-not-allowed opacity-50 grayscale' : 'cursor-pointer'
      } ${active ? 'bg-forest/10' : disabled ? '' : 'hover:bg-forest/5'}`}
    >
      <Tag size={16} className={`mt-0.5 shrink-0 ${disabled ? 'text-charcoal/50' : 'text-accent'}`} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 text-sm">
          <span className="font-bold tracking-wide">{voucher.code}</span>
          {best && <span className="rounded bg-accent px-1 text-[10px] font-bold uppercase text-white">Best</span>}
        </p>
        {voucher.campaignName && <p className="truncate text-xs text-charcoal/70">{voucher.campaignName}</p>}
        <p className="text-xs text-charcoal/60">
          {describeVoucher(voucher)}
          {voucher.minOrderAmount > 0 && ` · Min. order ${formatCurrency(voucher.minOrderAmount)}`}
        </p>
        <p className="text-[11px] text-charcoal/50">{voucherValidUntil(voucher)}</p>
      </div>
      <div className="shrink-0 text-right text-xs">
        {check.eligible ? (
          <span className="font-semibold text-accent">Save {formatCurrency(check.discount)}</span>
        ) : (
          <span className="font-semibold text-charcoal">{check.reason}</span>
        )}
      </div>
    </div>
  );
}

/** The applied voucher: what it takes off, or why it does not apply right now. */
function AppliedVoucherCard({ applied, onRemove }: { applied: AppliedVoucher; onRemove: () => void }) {
  const { code, voucher, loading, eligibility } = applied;
  const working = eligibility.eligible;

  return (
    <div>
      <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold">
        <TicketPercent size={16} className="text-accent" /> Voucher
      </p>
      <div
        className={`flex items-start gap-2 rounded-md border px-3 py-2 text-sm ${
          loading || working ? 'border-forest/30 bg-forest/5' : 'border-amber-300 bg-amber-50'
        }`}
      >
        {loading || working ? (
          <Tag size={16} className="mt-0.5 shrink-0 text-forest" />
        ) : (
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-bold tracking-wide">
            {code}
            {working && <span className="ml-2 font-semibold text-accent">−{formatCurrency(eligibility.discount)}</span>}
          </p>
          {voucher?.campaignName && <p className="truncate text-xs text-charcoal/70">{voucher.campaignName}</p>}
          {loading && <p className="text-xs text-charcoal/50">Checking…</p>}
          {!loading && !working && eligibility.reason && (
            <p className="text-xs text-amber-800">
              {eligibility.reason.startsWith('Add ') ? `${eligibility.reason} to use this voucher` : eligibility.reason}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove voucher ${code}`}
          className="shrink-0 p-0.5 text-charcoal/50 hover:text-red-600"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

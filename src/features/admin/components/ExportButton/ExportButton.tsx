import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import type { QueryValue } from '@/services/api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { buttonClass } from '@/features/admin/adminStyles';
import { downloadExcel } from '@/features/admin/exportExcel';

/**
 * Downloads the screen's data as an Excel file. `params` are the screen's current filters and sort, so the
 * file holds everything that matches them (not just the page on screen).
 */
export default function ExportButton({
  url,
  params,
  fileName,
  label = 'Export Excel',
  disabled = false,
}: {
  url: string;
  params: Record<string, QueryValue>;
  /** Used only when the server names no file. */
  fileName: string;
  label?: string;
  disabled?: boolean;
}) {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      await downloadExcel(token, url, params, fileName);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'The file could not be created.';
      dispatch(showToast({ tone: 'warning', message: `Export failed: ${message}` }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={run} disabled={busy || disabled} className={buttonClass.secondary}>
      {busy ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        <Download size={16} aria-hidden="true" />
      )}
      {busy ? 'Preparing…' : label}
    </button>
  );
}

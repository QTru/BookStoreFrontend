import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import Modal from '@/components/common/Modal/Modal';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/toastSlice';
import { selectToken } from '@/features/auth/authSlice';
import { baseApi } from '@/services/baseApi';
import { toQueryError } from '@/services/axiosBaseQuery';
import type { LibraryItem } from '@/types/library.types';
import { downloadFileName, fetchFile, libraryDownloadPath, saveBlob } from '../../services/libraryFiles';

/**
 * Saves the book to the device. The first download ends the refund option, so the customer is asked
 * before it happens (not again for a book already downloaded).
 */
export default function DownloadButton({ item }: { item: LibraryItem }) {
  const dispatch = useAppDispatch();
  const token = useAppSelector(selectToken);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const blob = await fetchFile(libraryDownloadPath(item.variantId), token);
      saveBlob(blob, downloadFileName(item.title, item.fileFormat));
      setAsking(false);
      // The server counted it: refresh "downloaded".
      dispatch(baseApi.util.invalidateTags(['Library']));
    } catch (error) {
      setAsking(false);
      dispatch(
        showToast({
          message: toQueryError(error as Parameters<typeof toQueryError>[0])?.message ?? 'The download failed',
          tone: 'warning',
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => (item.downloaded ? void run() : setAsking(true))}
        disabled={busy}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-charcoal/20 bg-white px-4 text-sm font-semibold hover:border-accent hover:text-accent disabled:opacity-60"
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
        Download
      </button>
      <Modal open={asking} title="Download this book?" onClose={() => !busy && setAsking(false)} size="max-w-sm">
        <p className="text-sm text-charcoal/70">
          Once you download <span className="font-semibold">{item.title}</span>, it can no longer be refunded. You can
          still read it online as often as you like.
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setAsking(false)}
            disabled={busy}
            className="inline-flex items-center justify-center rounded-md border border-charcoal/20 bg-white px-4 py-2 text-sm font-semibold text-charcoal/80 hover:bg-charcoal/5 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void run()}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {busy && <Loader2 size={16} className="animate-spin" />}
            Download anyway
          </button>
        </div>
      </Modal>
    </>
  );
}

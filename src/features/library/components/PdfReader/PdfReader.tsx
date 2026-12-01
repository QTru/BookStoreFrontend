import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, ZoomIn, ZoomOut } from 'lucide-react';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const ZOOMS = [0.6, 0.8, 1, 1.25, 1.5, 2];

interface PdfReaderProps {
  /** The PDF file's bytes. */
  data: ArrayBuffer;
  /** 1-based page to open at (clamped to the document). */
  initialPage?: number;
  /** Called after every page change (and once when the document opens). */
  onPageChange?: (page: number, total: number) => void;
}

/**
 * One-page-at-a-time PDF reader on pdf.js: fits the page to the width, zoom, previous / next, page
 * box, arrow keys. The file is drawn on a canvas and never handed to the browser as a link.
 */
export default function PdfReader({ data, initialPage = 1, onPageChange }: PdfReaderProps) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);
  const [zoomIndex, setZoomIndex] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [pageText, setPageText] = useState('1');
  const [width, setWidth] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const initialPageRef = useRef(initialPage);
  const onPageChangeRef = useRef(onPageChange);
  useEffect(() => {
    onPageChangeRef.current = onPageChange;
  }, [onPageChange]);

  // Open the document (pdf.js takes the buffer over, so give it a copy).
  useEffect(() => {
    let cancelled = false;
    const task = pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) });
    task.promise.then(
      (loaded) => {
        if (cancelled) return; // the task was destroyed with the document
        const start = Math.min(Math.max(1, initialPageRef.current), loaded.numPages);
        setDoc(loaded);
        setPage(start);
        setPageText(String(start));
        onPageChangeRef.current?.(start, loaded.numPages);
      },
      () => {
        if (!cancelled) setError('This file could not be opened as a PDF.');
      },
    );
    return () => {
      cancelled = true;
      void task.destroy();
    };
  }, [data]);

  // Follow the width of the reading area.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => setWidth(box.clientWidth));
    observer.observe(box);
    setWidth(box.clientWidth);
    return () => observer.disconnect();
  }, []);

  // Draw the current page.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!doc || !canvas || width === 0) return;
    let cancelled = false;
    let task: RenderTask | null = null;
    setRendering(true);
    doc
      .getPage(page)
      .then((pdfPage) => {
        if (cancelled) return;
        const base = pdfPage.getViewport({ scale: 1 });
        const scale = ((width - 2) / base.width) * ZOOMS[zoomIndex]!;
        const viewport = pdfPage.getViewport({ scale });
        const ratio = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * ratio);
        canvas.height = Math.floor(viewport.height * ratio);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        task = pdfPage.render({
          canvas,
          viewport,
          transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0],
        });
        return task.promise;
      })
      .then(() => {
        if (!cancelled) setRendering(false);
      })
      .catch((reason: unknown) => {
        // A render cancelled by a newer one is not an error.
        if (!cancelled && (reason as { name?: string }).name !== 'RenderingCancelledException') {
          setError('This page could not be drawn.');
          setRendering(false);
        }
      });
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, page, width, zoomIndex]);

  const total = doc?.numPages ?? 0;
  const goTo = useCallback(
    (next: number) => {
      if (!doc) return;
      const target = Math.min(Math.max(1, next), doc.numPages);
      setPage(target);
      setPageText(String(target));
      onPageChangeRef.current?.(target, doc.numPages);
      // A new page starts at its top: bring the reader (toolbar and page) back to the top of the screen.
      rootRef.current?.scrollIntoView({ block: 'start' });
    },
    [doc],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).tagName === 'INPUT') return;
      if (event.key === 'ArrowRight' || event.key === 'PageDown') goTo(page + 1);
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') goTo(page - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, page]);

  const buttonClass =
    'flex size-9 items-center justify-center rounded-md border border-charcoal/20 bg-white hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40';

  if (error) {
    return (
      <div role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="flex scroll-mt-2 flex-col gap-3">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-center gap-2 rounded-lg bg-white/95 p-2 shadow-sm ring-1 ring-charcoal/10 backdrop-blur">
        <button
          type="button"
          onClick={() => goTo(page - 1)}
          disabled={!doc || page <= 1}
          aria-label="Previous page"
          className={buttonClass}
        >
          <ChevronLeft size={18} />
        </button>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const typed = Number(pageText);
            if (Number.isFinite(typed)) goTo(Math.round(typed));
            else setPageText(String(page));
          }}
          className="flex items-center gap-1.5 text-sm"
        >
          <label htmlFor="pdf-page" className="sr-only">
            Page
          </label>
          <input
            id="pdf-page"
            inputMode="numeric"
            value={pageText}
            onChange={(event) => setPageText(event.target.value)}
            onBlur={() => setPageText(String(page))}
            disabled={!doc}
            className="h-9 w-14 rounded-md border border-charcoal/20 bg-white text-center"
          />
          <span className="text-charcoal/60">/ {total || '…'}</span>
        </form>
        <button
          type="button"
          onClick={() => goTo(page + 1)}
          disabled={!doc || page >= total}
          aria-label="Next page"
          className={buttonClass}
        >
          <ChevronRight size={18} />
        </button>
        <span className="mx-1 hidden h-6 w-px bg-charcoal/15 sm:block" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setZoomIndex((z) => Math.max(0, z - 1))}
          disabled={zoomIndex === 0}
          aria-label="Zoom out"
          className={buttonClass}
        >
          <ZoomOut size={18} />
        </button>
        <span className="w-12 text-center text-sm text-charcoal/70">{Math.round(ZOOMS[zoomIndex]! * 100)}%</span>
        <button
          type="button"
          onClick={() => setZoomIndex((z) => Math.min(ZOOMS.length - 1, z + 1))}
          disabled={zoomIndex === ZOOMS.length - 1}
          aria-label="Zoom in"
          className={buttonClass}
        >
          <ZoomIn size={18} />
        </button>
      </div>

      <div
        ref={boxRef}
        className="relative overflow-auto rounded-lg bg-charcoal/5 p-0 ring-1 ring-charcoal/10"
        style={{ minHeight: '60vh' }}
      >
        {(!doc || rendering) && (
          <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1.5 shadow">
            <Loader2 size={18} className="animate-spin text-accent" aria-label="Loading page" />
          </div>
        )}
        <canvas ref={canvasRef} className="mx-auto block bg-white" />
      </div>
    </div>
  );
}

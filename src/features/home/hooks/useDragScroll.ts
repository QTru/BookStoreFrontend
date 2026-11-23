import { useCallback } from 'react';

/** Pixels the mouse must move before a press becomes a drag (smaller moves stay clicks). */
const DRAG_THRESHOLD = 5;

/**
 * Callback ref that lets mouse users scroll a horizontal row by pressing and dragging.
 * Touch and pen keep the browser's native swipe. The click that ends a drag is swallowed,
 * so dragging across a card does not open the book. While dragging, the element gets
 * data-dragging="true" (used to pause scroll snapping and show a grabbing cursor).
 *
 * A callback ref (not useEffect) so it also attaches when the row mounts later,
 * e.g. after an error state is replaced by the list.
 */
export function useDragScroll() {
  return useCallback((row: HTMLElement | null) => {
    if (!row) return;

    let pointerId: number | null = null;
    let startX = 0;
    let startScroll = 0;
    let dragging = false;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startScroll = row.scrollLeft;
      dragging = false;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      const dx = event.clientX - startX;
      if (!dragging) {
        if (Math.abs(dx) < DRAG_THRESHOLD) return;
        dragging = true;
        // Capture only now: capturing on press would retarget plain clicks to the row.
        row.setPointerCapture(event.pointerId);
        row.dataset.dragging = 'true';
      }
      row.scrollLeft = startScroll - dx;
    };

    const endDrag = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      delete row.dataset.dragging; // Snapping resumes and settles on the nearest card.
    };

    // Capture phase: runs before the card's link handles the click that follows a drag.
    const onClick = (event: MouseEvent) => {
      if (!dragging) return;
      dragging = false;
      event.preventDefault();
      event.stopPropagation();
    };

    // Stops the browser's own drag-and-drop of links and cover images.
    const onDragStart = (event: DragEvent) => event.preventDefault();

    row.addEventListener('pointerdown', onPointerDown);
    row.addEventListener('pointermove', onPointerMove);
    row.addEventListener('pointerup', endDrag);
    row.addEventListener('pointercancel', endDrag);
    row.addEventListener('click', onClick, true);
    row.addEventListener('dragstart', onDragStart);

    return () => {
      row.removeEventListener('pointerdown', onPointerDown);
      row.removeEventListener('pointermove', onPointerMove);
      row.removeEventListener('pointerup', endDrag);
      row.removeEventListener('pointercancel', endDrag);
      row.removeEventListener('click', onClick, true);
      row.removeEventListener('dragstart', onDragStart);
    };
  }, []);
}

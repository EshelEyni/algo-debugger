import type { MouseEvent, PointerEvent } from 'react';

/** The mouse must move this far before it counts as a drag. Less is a click. */
const DRAG_START = 4;

let drag: { x: number; left: number; moved: boolean } | null = null;

const canScroll = (el: HTMLElement) => el.scrollWidth > el.clientWidth;

/** Props for an element that scrolls sideways: dragging inside it with the mouse scrolls it. */
export const dragScroll = {
  onPointerEnter: (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.cursor = canScroll(el) ? 'grab' : '';
    // Dragging scrolls, so it must not select the text too.
    el.style.userSelect = canScroll(el) ? 'none' : '';
  },
  onPointerDown: (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    // Touch already scrolls by dragging. A press below the content is on the scroll bar.
    const onBar = e.clientY > el.getBoundingClientRect().top + el.clientHeight;
    drag = e.pointerType === 'mouse' && e.button === 0 && !onBar && canScroll(el) ? { x: e.clientX, left: el.scrollLeft, moved: false } : null;
  },
  onPointerMove: (e: PointerEvent<HTMLElement>) => {
    if (!drag || !(e.buttons & 1)) return;
    const el = e.currentTarget;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < DRAG_START) return;
    if (!drag.moved) {
      drag.moved = true;
      // Keeps the drag going when the mouse leaves the element.
      el.setPointerCapture(e.pointerId);
      el.style.cursor = 'grabbing';
    }
    el.scrollLeft = drag.left - dx;
  },
  onPointerUp: (e: PointerEvent<HTMLElement>) => {
    if (drag?.moved) e.currentTarget.style.cursor = 'grab';
  },
  /** The end of a drag is not a click, so it does not reach the button around the element. */
  onClick: (e: MouseEvent<HTMLElement>) => {
    if (drag?.moved) e.stopPropagation();
    drag = null;
  },
};

import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';

/** The mouse must move this far before it counts as a drag. Less is a click. */
const DRAG_START = 4;

/** Sorts rows by a saved list of keys. Rows that are not in the list keep their own order, at the end. */
export function inOrder<T extends { key: string }>(rows: T[], order: string[]): T[] {
  const place = new Map(order.map((key, i) => [key, i]));
  const at = (row: T) => place.get(row.key) ?? order.length;
  return [...rows].sort((a, b) => at(a) - at(b));
}

/** Moves one key, so that `before` of the other keys come before it. */
export function moveKey(keys: string[], key: string, before: number): string[] {
  const rest = keys.filter((k) => k !== key);
  return [...rest.slice(0, before), key, ...rest.slice(before)];
}

/**
 * Lets the rows of a list be dragged up and down. The rows move while you drag, and `onDrop` gets the new order.
 * Put `listProps` on the list. Each row is a direct child of it with a `data-key`.
 */
export function useDragOrder(keys: string[], onDrop: (keys: string[]) => void) {
  const [drag, setDrag] = useState<{ key: string; keys: string[] } | null>(null);
  const press = useRef<{ key: string; y: number } | null>(null);
  /** The mouse button went up after a drag, so the click that follows is not a click on the row. */
  const dropped = useRef(false);

  const listProps = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      dropped.current = false;
      const target = e.target as HTMLElement;
      const key = target.closest<HTMLElement>('[data-key]')?.dataset.key;
      press.current = e.button === 0 && key !== undefined && !target.closest('input, button') ? { key, y: e.clientY } : null;
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = press.current;
      if (!p) return;
      if (!(e.buttons & 1)) {
        press.current = null;
        setDrag(null);
        return;
      }
      if (!drag) {
        if (Math.abs(e.clientY - p.y) < DRAG_START) return;
        // Keeps the drag going when the mouse leaves the list.
        e.currentTarget.setPointerCapture(e.pointerId);
        getSelection()?.removeAllRanges();
      }
      const others = [...e.currentTarget.children].filter((el) => (el as HTMLElement).dataset.key !== p.key);
      const before = others.filter((el) => {
        const { top, height } = el.getBoundingClientRect();
        return top + height / 2 < e.clientY;
      }).length;
      setDrag({ key: p.key, keys: moveKey(keys, p.key, before) });
    },
    onPointerUp: () => {
      press.current = null;
      if (!drag) return;
      dropped.current = true;
      if (drag.keys.some((k, i) => k !== keys[i])) onDrop(drag.keys);
      setDrag(null);
    },
    onPointerCancel: () => {
      press.current = null;
      setDrag(null);
    },
    onClickCapture: (e: MouseEvent<HTMLElement>) => {
      if (dropped.current) e.stopPropagation();
      dropped.current = false;
    },
  };

  /** The order to draw now, and the key of the row in the hand. */
  return { keys: drag?.keys ?? keys, dragging: drag?.key, listProps };
}

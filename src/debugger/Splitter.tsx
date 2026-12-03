import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cls } from '../engine/format';

interface Props {
  /** "vertical" is a vertical bar that moves left and right. */
  orientation: 'vertical' | 'horizontal';
  /** What this handle resizes, for screen readers and the tooltip. */
  label: string;
  /** Called once when a drag starts. Remember the start sizes here. */
  onDragStart: () => void;
  /** Distance in px from where the drag started (right / down is positive). */
  onDrag: (delta: number) => void;
  /** Double-click or Enter: collapse or reopen the panel. */
  onToggle: () => void;
  /** Arrow keys while the handle has focus: move by `delta` px. */
  onKeyStep: (delta: number) => void;
  /** Tooltip. Defaults to a hint about dragging and collapsing. */
  hint?: string;
}

const KEY_STEP = 24;

/** A draggable divider between two panels. */
export function Splitter({ orientation, label, onDragStart, onDrag, onToggle, onKeyStep, hint }: Props) {
  const vertical = orientation === 'vertical';
  const start = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const end = () => {
    start.current = null;
    setDragging(false);
    document.body.classList.remove('resizing-x', 'resizing-y');
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = vertical ? e.clientX : e.clientY;
    setDragging(true);
    document.body.classList.add(vertical ? 'resizing-x' : 'resizing-y');
    onDragStart();
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (start.current === null) return;
    onDrag((vertical ? e.clientX : e.clientY) - start.current);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = vertical
      ? { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP }
      : { ArrowUp: -KEY_STEP, ArrowDown: KEY_STEP };
    if (e.key in keys) onKeyStep(keys[e.key]);
    else if (e.key === 'Enter' || e.key === ' ') onToggle();
    else return;
    // Keep the debugger's own arrow and space shortcuts from firing.
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div
      role="separator"
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      aria-label={`Resize ${label}`}
      tabIndex={0}
      title={hint ?? `Drag to resize ${label}. Drag it small to collapse. Double-click to collapse or open.`}
      className={cls('splitter', vertical ? 'v' : 'h', dragging && 'dragging')}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onDoubleClick={onToggle}
      onKeyDown={onKeyDown}
    >
      <span className="splitter-grip" />
    </div>
  );
}

/** The thin bar a collapsed panel turns into. Click it to open the panel again. */
export function Rail({ side, label, onOpen }: { side: 'left' | 'right' | 'bottom'; label: string; onOpen: () => void }) {
  const arrow = side === 'left' ? '»' : side === 'right' ? '«' : '▴';
  return (
    <button className={`rail rail-${side}`} onClick={onOpen} title={`Open ${label}`}>
      <span className="rail-arrow">{arrow}</span>
      <span className="rail-label">{label}</span>
    </button>
  );
}

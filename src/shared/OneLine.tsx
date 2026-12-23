import { useLayoutEffect, useState, type ReactNode } from 'react';
import { cls } from '../engine/format';
import { IconChevronDown, IconChevronUp } from '../debugger/icons';
import { useElementSize } from './useElementSize';

/** Text that stays on one line. When it does not fit, a button shows or hides the rest. */
export function OneLine({ className, children }: { className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [textEl, setTextEl] = useState<HTMLSpanElement | null>(null);
  /** The text does not fit on one line, so there is something to show or hide. */
  const [long, setLong] = useState(false);
  // Draws again when the width changes, so the text is measured again.
  useElementSize(textEl);

  useLayoutEffect(() => {
    if (!textEl) return;
    // Measure it as one line, also while it is open.
    textEl.classList.remove('open');
    setLong(textEl.scrollWidth > textEl.clientWidth);
    textEl.classList.toggle('open', open);
  });

  const label = open ? 'Show one line' : 'Show the full text';
  return (
    <div className={cls('one-line', className)}>
      <span ref={setTextEl} className={cls('one-line-text', open && 'open')}>
        {children}
      </span>
      {/* Always in the layout, so the text has the same width with and without it. */}
      <button className={cls('one-line-toggle', !long && 'off')} aria-expanded={open} aria-label={label} title={label} onClick={() => setOpen((o) => !o)}>
        {open ? <IconChevronUp /> : <IconChevronDown />}
      </button>
    </div>
  );
}

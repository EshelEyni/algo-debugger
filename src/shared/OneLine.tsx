import { useLayoutEffect, useState, type ReactNode } from 'react';
import { cls, nestedLines } from '../engine/format';
import { IconChevronDown, IconChevronUp } from '../debugger/icons';
import { dragScroll } from './dragScroll';
import { useNestedRows } from './NestedRows';
import { useElementSize } from './useElementSize';

interface Props {
  text: string;
  /** Shown before the text, e.g. the name of the test case. */
  before?: ReactNode;
  className?: string;
}

/**
 * Text on one line. When it does not fit, a button shows or hides the rest.
 * A nested array starts open, with one row per inner array (nestedLines). The rows can be dragged sideways.
 */
export function OneLine({ text, before, className }: Props) {
  // Two choices, because the text changes from step to step: rows start open, and other long text starts closed.
  const [rowsOpen, setRowsOpen] = useState(true);
  const [longOpen, setLongOpen] = useState(false);
  const [textEl, setTextEl] = useState<HTMLSpanElement | null>(null);
  /** The text does not fit on one line, so there is something to show or hide. */
  const [long, setLong] = useState(false);
  const lines = useNestedRows() ? nestedLines(text) : text;
  const nested = lines !== text;
  const [open, setOpen] = nested ? [rowsOpen, setRowsOpen] : [longOpen, setLongOpen];
  const rows = open && nested;
  // Draws again when the width changes, so the text is measured again. A nested array always has the button.
  useElementSize(nested ? null : textEl);

  useLayoutEffect(() => {
    if (!textEl || nested) return;
    // Measure it as one line, also while it is open.
    textEl.classList.remove('open');
    setLong(textEl.scrollWidth > textEl.clientWidth);
    textEl.classList.toggle('open', open);
  });

  const label = open ? 'Show one line' : 'Show the full text';
  return (
    <div className={cls('one-line', className)}>
      {/* The key makes a new element, so a closed text is not left scrolled to the side. */}
      <span key={String(rows)} ref={setTextEl} className={cls('one-line-text', open && 'open', rows && 'rows')} {...(rows && dragScroll)}>
        {before}
        {rows ? lines : text}
      </span>
      {/* Always in the layout, so the text has the same width with and without it. */}
      <button
        className={cls('one-line-toggle', !long && !nested && 'off')}
        aria-expanded={open}
        aria-label={label}
        title={label}
        onClick={(e) => {
          // The Console line around it has its own click.
          e.stopPropagation();
          setOpen(!open);
        }}
      >
        {open ? <IconChevronUp /> : <IconChevronDown />}
      </button>
    </div>
  );
}

/** Text that wraps as usual. Only a nested array gets the button and the rows. */
export function NestedText(props: Props) {
  const nested = useNestedRows() && nestedLines(props.text) !== props.text;
  return nested ? <OneLine {...props} /> : <span className={props.className}>{props.before}{props.text}</span>;
}

/** Text up to this long keeps the normal square box. Longer text gets a wider box, so it stays on one line. */
const SQUARE_MAX = 6;
/** Text longer than this wraps after all, so one box can't fill the window. */
const LINE_MAX = 40;
/** An array with more text than this in all its boxes uses a smaller font. */
const LONG_ARRAY = 70;

/** Width of one character of the code font, as a part of the font size. A little more than the real width. */
const CHAR = 0.62;

export interface CellFit {
  width: number;
  /** Set only for a wide box. A square box gets its font size from the CSS. */
  fontSize?: number;
}

/** The box size for each text of an array. `cell` is the side of a square box. */
export function fitCells(texts: string[], cell: number, compact: boolean): CellFit[] {
  const total = texts.reduce((sum, t) => sum + t.length, 0);
  const fontSize = compact ? 14 : total > LONG_ARRAY ? 15 : 20;
  const padding = compact ? 14 : total > LONG_ARRAY ? 20 : 28;
  return texts.map((t) => {
    if (t.length <= SQUARE_MAX) return { width: cell };
    const text = Math.min(t.length, LINE_MAX) * fontSize * CHAR;
    return { width: Math.max(cell, Math.ceil(text + padding)), fontSize };
  });
}

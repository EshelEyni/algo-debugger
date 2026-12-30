import { motion } from 'motion/react';
import type { ArrayVisual, PointerColor } from '../types/trace';
import { useLanguage } from '../shared/LanguageContext';
import { fitCells } from './cellWidth';
import { ValuesRow } from './ValuesRow';

const POINTER_ROW = 34;

/** Arrays longer than this use small cells, so a 26-letter count array fits on screen. */
const COMPACT_FROM = 13;
const SIZES = {
  normal: { cell: 68, gap: 14, lift: -14 },
  compact: { cell: 34, gap: 3, lift: -18 },
};

/** How a cell, or a whole inline array, slides to its new place. */
const slide = { layout: { duration: 0.7, ease: [0.4, 0, 0.2, 1] as const } };

/** Linked lists need room for the arrow between two nodes. */
const LINK_GAP = 34;
/** Room after the last node for "null" or "↺ 2". */
const TAIL = 50;

const POINTER_COLORS: PointerColor[] = ['blue', 'purple', 'orange', 'green', 'pink'];

const spring = { type: 'spring', stiffness: 300, damping: 26 } as const;

/**
 * Draws one array: boxes, index labels and pointer arrows.
 * Cells are keyed by `ids`, so when values move (e.g. after a sort)
 * each box slides to its new place. A box grows when its text is long (cellWidth.ts).
 */
export function ArrayView({ arr }: { arr: ArrayVisual }) {
  const { formatValue } = useLanguage();
  const n = arr.values.length;
  const compact = arr.compact ?? n >= COMPACT_FROM;
  const size = compact ? SIZES.compact : SIZES.normal;
  const { cell: CELL, lift } = size;
  const linked = arr.linked === true;
  const GAP = linked ? LINK_GAP : size.gap;
  const texts = arr.values.map((v) => formatValue(v));
  const fits = fitCells(texts, CELL, compact);
  /** Left edge of each box, and of the place after the last one. */
  const lefts = [0];
  for (const f of fits) lefts.push(lefts[lefts.length - 1] + f.width + GAP);
  const leftOf = (i: number) => (i < 0 ? i * (CELL + GAP) : i <= n ? lefts[i] : lefts[n] + (i - n) * (CELL + GAP));
  const ids = arr.ids ?? arr.values.map((_, i) => i);
  const states = new Map((arr.cells ?? []).map((c) => [c.index, c.state]));
  const lifted = new Set(arr.lifted ?? []);
  const pointers = arr.pointers ?? [];

  // Pointers on the same index stack downward.
  const rank = new Map<string, number>();
  const used = new Map<number, number>();
  for (const p of pointers) {
    const r = used.get(p.index) ?? 0;
    rank.set(p.name, r);
    used.set(p.index, r + 1);
  }
  const rows = Math.max(1, ...used.values());

  // Room for pointers that sit just outside the array (index -1 or n).
  const hasBefore = pointers.some((p) => p.index < 0);
  const hasAfter = pointers.some((p) => p.index >= n);
  const offset = hasBefore ? CELL + GAP : 0;
  // A linked list ends with an arrow and "null" (or "↺ 2"). A pointer at index n points at that null.
  const width = (n > 0 ? lefts[n] - GAP : CELL) + offset + (linked && n > 0 ? GAP + TAIL : hasAfter ? CELL + GAP : 0);
  const tail = arr.cycleTo === undefined ? formatValue(null) : `↺ ${arr.cycleTo}`;
  const gapStyle = linked ? { gap: GAP } : undefined;

  return (
    <div className={`arr${compact ? ' compact' : ''}${arr.set ? ' set' : ''}${arr.below ? ' with-values' : ''}`}>
      <div className="arr-label">
        {arr.label}
        {arr.set && <span className="arr-kind"> (set)</span>}
      </div>
      <div className="arr-body" style={{ width }}>
        {n === 0 ? (
          <div className="arr-empty" style={{ marginLeft: offset }}>
            {arr.single ? '–' : 'empty'}
          </div>
        ) : (
          <div className="arr-cells" style={{ marginLeft: offset, ...gapStyle }}>
            {texts.map((text, i) => {
              const { width: w, fontSize } = fits[i];
              // 1 to 3 characters use the full size. Longer text gets a smaller font class.
              const len = text.length <= 3 ? '' : ` len-${Math.min(text.length, 6)}`;
              return (
                <motion.div
                  key={String(ids[i])}
                  layout="position"
                  transition={slide}
                  className="cell-slot"
                  style={{ width: w }}
                >
                  <motion.div
                    className={`cell cell-${states.get(i) ?? 'idle'}${len}`}
                    initial={false}
                    animate={{ y: lifted.has(i) ? lift : 0, scale: lifted.has(i) ? 1.06 : 1 }}
                    transition={spring}
                    style={{ width: w, fontSize }}
                  >
                    {text}
                  </motion.div>
                  {linked && (
                    <span className="link-arrow" style={{ left: w, width: GAP }}>
                      →
                    </span>
                  )}
                  {linked && i === n - 1 && (
                    <span className={arr.cycleTo === undefined ? 'link-tail' : 'link-tail cycle'} style={{ left: w + GAP }}>
                      {tail}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
        {/* A set and a single value have no indexes. */}
        {!arr.set && !arr.single && (
          <div className="arr-indexes" style={{ marginLeft: offset, ...gapStyle }}>
            {arr.values.map((_, i) => (
              <div key={i} className="idx" style={{ width: fits[i].width }}>
                {arr.indexLabels?.[i] ?? i}
              </div>
            ))}
          </div>
        )}
        {/* No pointer row when the array never has a pointer. A small-cell array also skips it on a step without pointers,
            so a stack of them (a Sudoku board) stays short. */}
        <div className="arr-pointers" style={{ height: pointers.length === 0 && (compact || arr.below || arr.noPointers) ? 0 : rows * POINTER_ROW + 6 }}>
          {pointers.map((p, k) => {
            const color = p.color ?? POINTER_COLORS[k % POINTER_COLORS.length];
            const outside = p.index < 0 || p.index >= n;
            return (
              <motion.div
                key={p.name}
                className={`ptr ptr-${color}${outside ? ' outside' : ''}`}
                initial={false}
                animate={{ x: offset + leftOf(p.index), y: (rank.get(p.name) ?? 0) * POINTER_ROW }}
                transition={spring}
                style={{ width: fits[p.index]?.width ?? CELL }}
              >
                <span className="ptr-arrow" />
                <span className="ptr-label">{p.name}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
      {arr.below && (
        <ValuesRow
          label={arr.below.label}
          values={arr.below.values}
          cells={fits.map((f, i) => ({ id: String(ids[i]), width: f.width, state: states.get(i) ?? 'idle' }))}
        />
      )}
    </div>
  );
}

/** All arrays of a step, one per line. Inline arrays that follow each other share a line, and wrap when it is full. */
export function ArrayList({ arrays }: { arrays: ArrayVisual[] }) {
  const lines: ArrayVisual[][] = [];
  for (const a of arrays) {
    const last = lines.at(-1);
    if (a.inline && last?.[0].inline) last.push(a);
    else lines.push([a]);
  }
  return lines.map((line) =>
    line[0].inline ? (
      <div key={`line-${line[0].id}`} className="arr-line">
        {line.map((a) => (
          // When a new array joins the line, the others slide aside together with their labels.
          <motion.div key={a.id} layout="position" transition={slide}>
            <ArrayView arr={a} />
          </motion.div>
        ))}
      </div>
    ) : (
      <ArrayView key={line[0].id} arr={line[0]} />
    ),
  );
}

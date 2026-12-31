import { motion } from 'framer-motion';
import type { GridVisual, PointerColor, Value } from '../types/trace';
import { useLanguage } from '../shared/LanguageContext';

/*
 * Draws one 2D grid: column numbers on top, row numbers on the left, and colored cells.
 * A pointer is a colored ring around its cell with its name above it; it slides from cell to cell.
 * A grid with `box` is drawn as a Sudoku board instead (SudokuBoard), and one with `matrix` as a big matrix (Matrix).
 */

const SIZES = { normal: { cell: 40, gap: 4 }, compact: { cell: 28, gap: 4 } };
/** Width of the row numbers, and of `rowLabels`. */
const ROW_NUMBER = 22;
const ROW_LABEL = 104;
/** Width of the row numbers of a Sudoku board. They are big. */
const BOARD_ROW_NUMBER = 24;
const POINTER_COLORS: PointerColor[] = ['blue', 'purple', 'orange', 'green', 'pink'];
const spring = { type: 'spring', stiffness: 300, damping: 26 } as const;

export function GridView({ g }: { g: GridVisual }) {
  if (g.box) return <SudokuBoard g={g} box={g.box} />;
  return g.matrix ? <Matrix g={g} /> : <PlainGrid g={g} />;
}

/** One big matrix. Each cell holds its note, its value and its pointers. Row and column pointers stand outside, next to the numbers. */
function Matrix({ g }: { g: GridVisual }) {
  const { formatValue } = useLanguage();
  const states = new Map((g.cells ?? []).map((x) => [`${x.r},${x.c}`, x.state]));
  const cols = Math.max(0, ...g.rows.map((row) => row.length));
  const cellClass = (r: number, c: number, length: number) => {
    const names = ['mcell'];
    const state = states.get(`${r},${c}`);
    if (state) names.push(`cell-${state}`);
    if (length > 4) names.push('long');
    if (r === g.rows.length - 1) names.push('last-row');
    if (c === cols - 1) names.push('last-col');
    return names.join(' ');
  };
  const tag = (p: { name: string; color?: PointerColor }, arrow = '') => (
    <span key={p.name} className={`mtag ptr-${p.color ?? 'blue'}`}>
      {p.name}
      {arrow}
    </span>
  );
  return (
    <div className="matrix">
      <div className="arr-label">{g.label}</div>
      <div className="matrix-body" style={{ gridTemplateColumns: `var(--mside) repeat(${cols}, var(--mcell)) var(--mside)` }}>
        <span />
        {Array.from({ length: cols }, (_, c) => (
          <div key={`h${c}`} className="matrix-col">
            {g.colPointer?.index === c && tag(g.colPointer, ' ↓')}
            <span className="matrix-idx">{c}</span>
          </div>
        ))}
        <span />
        {g.rows.map((row, r) => [
          <div key={`r${r}`} className="matrix-row">
            {g.rowPointer?.index === r && tag(g.rowPointer, ' →')}
            <span className="matrix-idx">{r}</span>
          </div>,
          ...Array.from({ length: cols }, (_, c) => {
            const v = row[c];
            const s = v === undefined ? '' : typeof v === 'string' ? v : formatValue(v);
            return (
              <div key={`${r},${c}`} className={cellClass(r, c, s.length)}>
                <span className="mnote">{g.notes?.[r]?.[c]}</span>
                <span>{s}</span>
                <span className="mtags">{(g.pointers ?? []).filter((p) => p.r === r && p.c === c).map((p) => tag(p))}</span>
              </div>
            );
          }),
          <span key={`e${r}`} />,
        ])}
      </div>
    </div>
  );
}

/** Cells that touch, with thick lines around each box. The cell size comes from the window size (animation.css). */
function SudokuBoard({ g, box }: { g: GridVisual; box: number }) {
  const { formatValue } = useLanguage();
  const states = new Map((g.cells ?? []).map((x) => [`${x.r},${x.c}`, x.state]));
  const shaded = new Set((g.shaded ?? []).map((x) => `${x.r},${x.c}`));
  const cols = Math.max(0, ...g.rows.map((row) => row.length));
  const cellClass = (r: number, c: number) => {
    const names = ['scell'];
    const state = states.get(`${r},${c}`);
    if (state) names.push(`cell-${state}`);
    if (shaded.has(`${r},${c}`)) names.push('shaded');
    if (r % box === 0) names.push('box-top');
    if (c % box === 0) names.push('box-left');
    if (r === g.rows.length - 1) names.push('box-bottom');
    if (c === cols - 1) names.push('box-right');
    return names.join(' ');
  };
  return (
    <div className="sudoku">
      <div className="arr-label">{g.label}</div>
      <div className="sudoku-body" style={{ gridTemplateColumns: `${BOARD_ROW_NUMBER}px repeat(${cols}, var(--cell))` }}>
        <span />
        {Array.from({ length: cols }, (_, c) => (
          <span key={`h${c}`} className="grid-idx">
            {g.colLabels?.[c] ?? c}
          </span>
        ))}
        {g.rows.map((row, r) => [
          <span key={`r${r}`} className="grid-idx row">
            {g.rowLabels?.[r] ?? r}
          </span>,
          ...row.map((v, c) => (
            <div key={`${r},${c}`} className={cellClass(r, c)}>
              {typeof v === 'string' ? v : formatValue(v)}
            </div>
          )),
        ])}
      </div>
    </div>
  );
}

function PlainGrid({ g }: { g: GridVisual }) {
  const { formatValue } = useLanguage();
  const { cell: CELL, gap: GAP } = g.compact ? SIZES.compact : SIZES.normal;
  const PITCH = CELL + GAP;
  const side = g.rowLabels ? ROW_LABEL : ROW_NUMBER;
  const text = (v: Value) => (typeof v === 'string' ? v : formatValue(v));
  const states = new Map((g.cells ?? []).map((x) => [`${x.r},${x.c}`, x.state]));
  const lifted = new Set((g.lifted ?? []).map((x) => `${x.r},${x.c}`));
  const cols = Math.max(0, ...g.rows.map((row) => row.length));
  // Pointers on the same cell stack their names upward.
  const used = new Map<string, number>();
  const tags = (g.pointers ?? []).map((p, k) => {
    const key = `${p.r},${p.c}`;
    const rank = used.get(key) ?? 0;
    used.set(key, rank + 1);
    return { ...p, rank, color: p.color ?? POINTER_COLORS[k % POINTER_COLORS.length] };
  });

  return (
    <div className={g.compact ? 'grid-vis compact' : 'grid-vis'}>
      <div className="arr-label">{g.label}</div>
      <div className="grid-body" style={{ gridTemplateColumns: `${side}px repeat(${cols}, ${CELL}px)`, gap: GAP }}>
        <span />
        {Array.from({ length: cols }, (_, c) => (
          <span key={`h${c}`} className="grid-idx">
            {g.colLabels?.[c] ?? c}
          </span>
        ))}
        {g.rows.map((row, r) => [
          <span key={`r${r}`} className="grid-idx row">
            {g.rowLabels?.[r] ?? r}
          </span>,
          ...Array.from({ length: cols }, (_, c) => {
            const key = `${r},${c}`;
            const v = row[c];
            const s = text(v);
            return (
              <motion.div
                key={key}
                className={`gcell${states.has(key) ? ` cell-${states.get(key)}` : ''}${s.length > 3 ? ' long' : ''}`}
                initial={false}
                animate={{ scale: lifted.has(key) ? 1.14 : 1 }}
                transition={spring}
              >
                {v === undefined ? '' : s}
              </motion.div>
            );
          }),
        ])}
        {tags.map((t) => (
          <motion.div
            key={t.name}
            className={`gtag-cell ptr-${t.color}`}
            initial={false}
            animate={{ x: side + GAP + t.c * PITCH, y: (t.r + 1) * (16 + GAP) + t.r * (CELL - 16) }}
            transition={spring}
            style={{ width: CELL, height: CELL }}
          >
            <span className="gtag-name" style={{ top: -15 - t.rank * 15 }}>
              {t.name}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

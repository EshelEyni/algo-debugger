import { motion } from 'framer-motion';
import type { GridVisual, PointerColor, Value } from '../types/trace';
import { useLanguage } from '../shared/LanguageContext';

/*
 * Draws one 2D grid: column numbers on top, row numbers on the left, and colored cells.
 * A pointer is a colored ring around its cell with its name above it; it slides from cell to cell.
 */

const CELL = 40;
const GAP = 4;
const PITCH = CELL + GAP;
const POINTER_COLORS: PointerColor[] = ['blue', 'purple', 'orange', 'green', 'pink'];
const spring = { type: 'spring', stiffness: 300, damping: 26 } as const;

export function GridView({ g }: { g: GridVisual }) {
  const { formatValue } = useLanguage();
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
    <div className="grid-vis">
      <div className="arr-label">{g.label}</div>
      <div className="grid-body" style={{ gridTemplateColumns: `22px repeat(${cols}, ${CELL}px)`, gap: GAP }}>
        <span />
        {Array.from({ length: cols }, (_, c) => (
          <span key={`h${c}`} className="grid-idx">
            {c}
          </span>
        ))}
        {g.rows.map((row, r) => [
          <span key={`r${r}`} className="grid-idx row">
            {r}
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
            animate={{ x: 22 + GAP + t.c * PITCH, y: (t.r + 1) * (16 + GAP) + t.r * (CELL - 16) }}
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

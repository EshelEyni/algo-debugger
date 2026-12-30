import { motion } from 'motion/react';
import type { HistogramScene } from '../../types/trace';
import { COLORS, ScenePointers, spring, stackHeight } from './parts';

/*
 * A histogram and the rectangles the code tries in it (Largest Rectangle in Histogram).
 * The blue rectangle is the one the code looks at now. The dashed green frame is the best one so far.
 */

const COL = 60;
const GAP = 4;
const PITCH = COL + GAP;
/** Room above the tallest bar for its height label. */
const TOP = 26;
const MAX_BARS = 220;
const INDEX_ROW = 24;
const POINTER_ROW = 30;
/** The stack under the bars. */
const CELL = 34;

const move = { duration: 0.6, ease: [0.3, 0.7, 0.4, 1] } as const;

export function HistogramView({ scene }: { scene: HistogramScene }) {
  const { heights, rect, best, stack } = scene;
  const n = heights.length;
  const top = Math.max(1, ...heights);
  const unit = Math.min(40, MAX_BARS / top);
  const base = TOP + top * unit;
  const width = Math.max(n, 1) * PITCH - GAP;
  const pointers = scene.pointers ?? [];
  // The stack is above the pointers, so it does not move when two pointers share a column.
  const stackTop = base + INDEX_ROW + 4;
  const pointersTop = base + INDEX_ROW + (stack ? CELL + 10 : 0);
  const height = pointersTop + POINTER_ROW + stackHeight(pointers);
  const x = (i: number) => i * PITCH;

  const box = (r: NonNullable<HistogramScene['rect']>) => ({
    x: x(r.from),
    y: base - r.height * unit,
    width: x(r.to) + COL - x(r.from),
    height: r.height * unit,
  });
  const now = rect && box(rect);
  const frame = best && box(best);

  const barClass = (i: number) => {
    if (scene.finished) return 'histogram-bar';
    if (scene.popped === i) return 'histogram-bar popped';
    return stack?.includes(i) ? 'histogram-bar on' : 'histogram-bar';
  };

  return (
    <div className="rain">
      {scene.total !== undefined && (
        <div className="rain-total">
          {scene.finished ? 'Largest rectangle' : 'Best so far'}:{' '}
          <motion.b key={scene.total} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>
            {scene.total}
          </motion.b>
        </div>
      )}
      <svg className="rain-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Histogram with the rectangle the code looks at">
        <line x1={-4} x2={width + 4} y1={base + 0.5} y2={base + 0.5} className="rain-ground" />

        {heights.map((h, i) => (
          <g key={i}>
            <rect x={x(i)} y={base - h * unit} width={COL} height={h * unit} rx={3} className={barClass(i)} />
            <text className="rain-bar-label" x={x(i) + COL / 2} y={base - h * unit - 8} textAnchor="middle">
              {h}
            </text>
            <text className="rain-index" x={x(i) + COL / 2} y={base + 17} textAnchor="middle">
              {i}
            </text>
          </g>
        ))}

        {now && <motion.rect initial={false} animate={now} transition={move} className="histogram-rect" />}
        {frame && (
          <motion.rect initial={false} animate={frame} transition={move} className={scene.finished ? 'container-best finished' : 'container-best'} />
        )}
        {now && scene.area !== undefined && (
          <motion.text
            className="container-area"
            initial={false}
            animate={{ x: now.x + now.width / 2, y: now.y + now.height / 2 + 5 }}
            transition={spring}
            textAnchor="middle"
          >
            {scene.area}
          </motion.text>
        )}

        {/* The stack: each index is under its own bar. */}
        {stack && (
          <g>
            <text className="rain-level-label" x={-8} y={stackTop + CELL / 2 + 5} textAnchor="end" fill={COLORS.purple}>
              stack
            </text>
            {heights.map((_, i) => (
              <g key={i} className={stack.includes(i) ? 'rain-cell ready' : 'rain-cell faded'}>
                <rect x={x(i)} y={stackTop} width={COL} height={CELL} rx={6} className={stack.includes(i) ? 'histogram-cell on' : 'histogram-cell'} />
                <text x={x(i) + COL / 2} y={stackTop + CELL / 2 + 6} textAnchor="middle">
                  {stack.includes(i) ? i : ''}
                </text>
              </g>
            ))}
          </g>
        )}

        <ScenePointers pointers={pointers} count={n} x={(i) => x(i) + COL / 2} y={pointersTop} />
      </svg>
    </div>
  );
}

import { motion } from 'motion/react';
import type { ContainerScene } from '../../types/trace';
import { ScenePointers, spring, stackHeight } from './parts';

/*
 * Two walls and the water between them (Container With Most Water).
 * The walls are thin, and the water goes from the middle of one wall to the middle of the other.
 * So its width on screen is the real width, j - i, and its area is the real area.
 */

const PITCH = 72;
const WALL = 18;
/** Room above the tallest wall for its height label. */
const TOP = 26;
const MAX_WALLS = 250;
const INDEX_ROW = 24;
const POINTER_ROW = 30;

const move = { duration: 0.6, ease: [0.3, 0.7, 0.4, 1] } as const;

export function ContainerView({ scene }: { scene: ContainerScene }) {
  const { heights, pair, best } = scene;
  const n = heights.length;
  const unit = Math.min(44, MAX_WALLS / Math.max(1, ...heights));
  const base = TOP + Math.max(0, ...heights) * unit;
  const width = Math.max(n, 1) * PITCH;
  const pointers = scene.pointers ?? [];
  const height = base + INDEX_ROW + POINTER_ROW + stackHeight(pointers);
  const faded = new Set(scene.faded ?? []);
  const x = (i: number) => i * PITCH + PITCH / 2;

  /** The rectangle of water between two walls. */
  const box = ([a, b]: [number, number]) => {
    const h = Math.min(heights[a], heights[b]) * unit;
    return { x: x(a), y: base - h, width: x(b) - x(a), height: h };
  };
  const water = pair && box(pair);
  const frame = best && box(best);
  // With an even width, a wall stands in the middle of the water. The number then goes in the space left of it.
  const areaX = pair && (x(pair[0]) + x(pair[1])) / 2 - ((pair[1] - pair[0]) % 2 === 0 ? PITCH / 2 : 0);
  const walls = new Set(pair ?? (scene.finished ? best : []) ?? []);

  return (
    <div className="rain">
      {scene.total !== undefined && (
        <div className="rain-total">
          {scene.finished ? 'Most water' : 'Best so far'}:{' '}
          <motion.b key={scene.total} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>
            {scene.total}
          </motion.b>
        </div>
      )}
      <svg className="rain-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Walls with water between two of them">
        <defs>
          <linearGradient id="container-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6aa7ff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#2f6fd6" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {water && <motion.rect initial={false} animate={water} transition={move} fill="url(#container-water)" />}
        {frame && (
          <motion.rect
            initial={false}
            animate={frame}
            transition={move}
            className={scene.finished ? 'container-best finished' : 'container-best'}
          />
        )}

        <line x1={0} x2={width} y1={base + 0.5} y2={base + 0.5} className="rain-ground" />

        {heights.map((h, i) => (
          <g key={i} className={faded.has(i) ? 'container-col faded' : 'container-col'}>
            <rect
              x={x(i) - WALL / 2}
              y={base - h * unit}
              width={WALL}
              height={h * unit}
              rx={3}
              className={walls.has(i) ? (scene.finished ? 'container-wall best' : 'container-wall on') : 'container-wall'}
            />
            <text className="rain-bar-label" x={x(i)} y={base - h * unit - 8} textAnchor="middle">
              {h}
            </text>
            <text className="rain-index" x={x(i)} y={base + 17} textAnchor="middle">
              {i}
            </text>
          </g>
        ))}

        {water && scene.area !== undefined && (
          <motion.text
            className="container-area"
            initial={false}
            animate={{ x: areaX, y: water.y + water.height / 2 + 5 }}
            transition={spring}
            textAnchor="middle"
          >
            {scene.area}
          </motion.text>
        )}

        <ScenePointers pointers={pointers} count={n} x={x} y={base + INDEX_ROW} />
      </svg>
    </div>
  );
}

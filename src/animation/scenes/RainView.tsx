import { useMemo, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import type { PointerColor, RainScene } from '../../types/trace';

/*
 * Rain falling on an elevation map. The bars are the heights, the blue blocks are the water
 * that the code has added so far. Drops fall all the time and splash on the bar or the water
 * they land on. The rain is decoration only: the water comes from the step's scene.
 */

const COL = 46;
const GAP = 6;
const PITCH = COL + GAP;
/** Room above the tallest bar, where the rain starts. */
const SKY = 56;
/** The tallest bar is at most this high. */
const MAX_BARS = 180;
const INDEX_ROW = 22;
const POINTER_ROW = 30;
const DROPS = 70;

const COLORS: Record<PointerColor, string> = {
  blue: '#8ab4f8',
  purple: '#c58af9',
  orange: '#fcad70',
  green: '#81c995',
  pink: '#ff8bcb',
};
const ORDER: PointerColor[] = ['blue', 'orange', 'purple', 'green', 'pink'];

const spring = { type: 'spring', stiffness: 260, damping: 26 } as const;

/** A small seeded random, so the drops keep their places between renders. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function RainView({ scene }: { scene: RainScene }) {
  const { heights, water } = scene;
  const n = heights.length;
  const top = Math.max(1, ...heights.map((h, i) => h + (water[i] ?? 0)));
  const unit = Math.min(40, MAX_BARS / top);
  const base = SKY + top * unit;
  const width = Math.max(n, 1) * PITCH - GAP;
  const pointers = scene.pointers ?? [];
  const height = base + INDEX_ROW + (pointers.length ? POINTER_ROW : 0);
  const filling = new Set(scene.filling ?? []);
  const x = (i: number) => i * PITCH;
  const y = (level: number) => base - level * unit;

  // Each drop has a fixed x, speed and start time. Only where it lands changes with the water.
  const drops = useMemo(() => {
    const rnd = random(n * 7919 + 17);
    return Array.from({ length: DROPS }, (_, k) => ({
      key: k,
      x: rnd() * width,
      duration: 0.7 + rnd() * 0.5,
      delay: -rnd() * 2,
      length: 10 + rnd() * 10,
    }));
  }, [n, width]);

  // Pointers on the same column stack downward.
  const rank = new Map<string, number>();
  const used = new Map<number, number>();
  for (const p of pointers) {
    const r = used.get(p.index) ?? 0;
    rank.set(p.name, r);
    used.set(p.index, r + 1);
  }
  const rows = Math.max(1, ...used.values());

  return (
    <div className="rain">
      {scene.total !== undefined && (
        <div className="rain-total">
          Water trapped: <motion.b key={scene.total} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>{scene.total}</motion.b>{' '}
          {scene.total === 1 ? 'unit' : 'units'}
        </div>
      )}
      <svg
        className="rain-svg"
        width={width}
        height={height + (rows - 1) * 16}
        viewBox={`0 0 ${width} ${height + (rows - 1) * 16}`}
        role="img"
        aria-label={`Elevation map with ${scene.total ?? 0} units of water`}
      >
        <defs>
          <linearGradient id="rain-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6aa7ff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#2f6fd6" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="rain-water-hot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a8d0ff" />
            <stop offset="1" stopColor="#4c8df6" />
          </linearGradient>
          <linearGradient id="rain-bar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5b5f69" />
            <stop offset="1" stopColor="#3d4048" />
          </linearGradient>
        </defs>

        {/* Ground */}
        <line x1={-4} x2={width + 4} y1={base + 0.5} y2={base + 0.5} className="rain-ground" />

        {heights.map((h, i) => {
          const w = water[i] ?? 0;
          const hot = filling.has(i);
          return (
            <g key={i}>
              {/* Water sits on top of the bar. It grows from the bar's top. */}
              <motion.rect
                x={x(i)}
                width={COL}
                initial={false}
                animate={{ y: y(h + w), height: w * unit }}
                transition={{ duration: 0.6, ease: [0.3, 0.7, 0.4, 1] }}
                fill={hot ? 'url(#rain-water-hot)' : 'url(#rain-water)'}
                className={hot ? 'rain-water hot' : 'rain-water'}
              />
              {w > 0 && (
                <motion.text
                  className="rain-water-label"
                  x={x(i) + COL / 2}
                  initial={false}
                  animate={{ y: y(h + w / 2) + 4, opacity: w * unit >= 16 ? 1 : 0 }}
                  transition={{ duration: 0.6 }}
                  textAnchor="middle"
                >
                  {w}
                </motion.text>
              )}
              {h > 0 && <rect x={x(i)} y={y(h)} width={COL} height={h * unit} rx={3} fill="url(#rain-bar)" className="rain-bar" />}
              {h > 0 && h * unit >= 16 && (
                <text className="rain-bar-label" x={x(i) + COL / 2} y={y(h) + 15} textAnchor="middle">
                  {h}
                </text>
              )}
              <text className="rain-index" x={x(i) + COL / 2} y={base + 16} textAnchor="middle">
                {i}
              </text>
            </g>
          );
        })}

        {/* Wall heights, e.g. leftMax over the columns it covers. The first label sits left of its line, the second right. */}
        {(scene.levels ?? []).map((lv, k) => {
          const color = COLORS[lv.color ?? ORDER[k % ORDER.length]];
          const from = Math.max(0, lv.from);
          const to = Math.min(n - 1, lv.to);
          if (to < from) return null;
          return (
            <motion.g key={lv.name} initial={false} animate={{ y: y(lv.value) }} transition={spring}>
              <motion.line
                initial={false}
                animate={{ x1: x(from) - 2, x2: x(to) + COL + 2 }}
                transition={spring}
                y1={0}
                y2={0}
                stroke={color}
                className="rain-level"
              />
              <motion.text
                initial={false}
                animate={{ x: k % 2 === 0 ? x(from) - 8 : x(to) + COL + 8 }}
                transition={spring}
                y={4}
                fill={color}
                textAnchor={k % 2 === 0 ? 'end' : 'start'}
                className="rain-level-label"
              >
                {lv.name} {lv.value}
              </motion.text>
            </motion.g>
          );
        })}

        {/* Rain. Each drop falls to the surface of the column under it, then splashes. */}
        <g className="rain-drops" aria-hidden="true">
          {drops.map((d) => {
            const col = Math.min(n - 1, Math.max(0, Math.floor(d.x / PITCH)));
            const surface = n ? y((heights[col] ?? 0) + (water[col] ?? 0)) : base;
            const style = {
              '--fall': `${surface}px`,
              animationDuration: `${d.duration}s`,
              animationDelay: `${d.delay}s`,
            } as CSSProperties;
            return (
              <g key={d.key} transform={`translate(${d.x} 0)`}>
                <line className="rain-drop" x1={0} x2={0} y1={-d.length} y2={0} style={style} />
                <g className="rain-splash" style={style}>
                  <circle cx={-4} cy={-2} r={1.3} />
                  <circle cx={4} cy={-3} r={1.1} />
                  <circle cx={0} cy={-4} r={1} />
                </g>
              </g>
            );
          })}
        </g>

        {/* Pointers under the index row. */}
        {pointers.map((p, k) => {
          const color = COLORS[p.color ?? ORDER[k % ORDER.length]];
          const r = rank.get(p.name) ?? 0;
          return (
            <motion.g
              key={p.name}
              initial={false}
              animate={{ x: x(p.index) + COL / 2, y: base + INDEX_ROW + r * 16 }}
              transition={spring}
              opacity={p.index < 0 || p.index >= n ? 0.55 : 1}
            >
              <path d="M0 2 L-5 9 L5 9 Z" fill={color} />
              <text y={21} textAnchor="middle" fill={color} className="rain-ptr">
                {p.name}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}

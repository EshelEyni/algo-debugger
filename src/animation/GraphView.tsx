import { motion } from 'framer-motion';
import type { GraphVisual, PointerColor } from '../types/trace';

/*
 * Draws one graph: nodes on a circle, edges as lines (or arrows), and pointer tags.
 * Node places come from the node order only, so a node stays put while its color changes.
 */

const R = 22; // node radius
const TAG = 18; // height of one pointer tag row
const POINTER_COLORS: PointerColor[] = ['blue', 'purple', 'orange', 'green', 'pink'];
const spring = { type: 'spring', stiffness: 300, damping: 26 } as const;

type Place = { x: number; y: number; d: { x: number; y: number } };

/** Nodes on a circle. The ring grows with the number of nodes, so neighbors on the circle do not touch. */
function circleLayout(g: GraphVisual) {
  const n = g.nodes.length;
  const ring = n <= 1 ? 0 : Math.max(64, (n * (2 * R + 30)) / (2 * Math.PI));
  const pad = R + 3 * TAG;
  const size = 2 * ring + 2 * pad;
  const c = size / 2;
  const place = new Map<string, Place>(
    g.nodes.map((nd, i) => {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(n, 1);
      const d = { x: Math.cos(a), y: Math.sin(a) };
      return [String(nd.id), { x: c + ring * d.x, y: c + ring * d.y, d: n === 1 ? { x: 0, y: 1 } : d }];
    }),
  );
  return { place, width: size, height: size };
}

const COL = 2 * R + 12; // grid layout: width of one column
const ROW = 2 * R + 48; // grid layout: height of one row

/** Nodes at their x (column) and y (row), like a tree. Tags sit above a node, notes below it. */
function gridLayout(g: GraphVisual) {
  const cols = Math.max(...g.nodes.map((nd) => nd.x!)) + 1;
  const rows = Math.max(...g.nodes.map((nd) => nd.y!)) + 1;
  const side = R + 8;
  const top = R + 2 * TAG + 6;
  const place = new Map<string, Place>(
    g.nodes.map((nd) => [String(nd.id), { x: side + nd.x! * COL, y: top + nd.y! * ROW, d: { x: 0, y: -1 } }]),
  );
  return { place, width: 2 * side + (cols - 1) * COL, height: top + (rows - 1) * ROW + R + 18 };
}

export function GraphView({ g }: { g: GraphVisual }) {
  const n = g.nodes.length;
  const grid = n > 0 && g.nodes.every((nd) => nd.x !== undefined && nd.y !== undefined);
  const { place, width, height } = grid ? gridLayout(g) : circleLayout(g);
  const edgeKeys = new Set(g.edges.map((e) => `${e.from}>${e.to}`));

  // Pointer tags sit outside the ring, away from the center. Tags on the same node stack outward.
  const used = new Map<string, number>();
  const tags = (g.pointers ?? []).flatMap((p, k) => {
    const at = place.get(String(p.node));
    if (!at) return [];
    const rank = used.get(String(p.node)) ?? 0;
    used.set(String(p.node), rank + 1);
    const out = R + 14 + rank * TAG;
    return [{ ...p, color: p.color ?? POINTER_COLORS[k % POINTER_COLORS.length], x: at.x + at.d.x * out, y: at.y + at.d.y * out }];
  });

  return (
    <div className="graph">
      <div className="arr-label">{g.label}</div>
      {n === 0 ? (
        <div className="arr-empty">empty</div>
      ) : (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="graph-svg">
          {g.edges.map((e, i) => {
            const a = place.get(String(e.from));
            const b = place.get(String(e.to));
            if (!a || !b) return null;
            // Keys must be unique, or React leaves old edges behind. A repeated edge gets its index.
            const key = g.edges.findIndex((x) => x.from === e.from && x.to === e.to) === i ? `${e.from}>${e.to}` : `${e.from}>${e.to}#${i}`;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            // Two arrows between the same pair (a → b and b → a) bend apart so both show.
            const bend = g.directed && edgeKeys.has(`${e.to}>${e.from}`) ? 18 : 0;
            const sx = a.x + ux * R;
            const sy = a.y + uy * R;
            const ex = b.x - ux * (R + (g.directed ? 3 : 0));
            const ey = b.y - uy * (R + (g.directed ? 3 : 0));
            const mx = (sx + ex) / 2 - uy * bend;
            const my = (sy + ey) / 2 + ux * bend;
            // Arrow head: along the direction from the bend point to the end.
            const hx = ex - mx;
            const hy = ey - my;
            const hl = Math.hypot(hx, hy) || 1;
            const ax = hx / hl;
            const ay = hy / hl;
            const head = `${ex},${ey} ${ex - ax * 10 - ay * 5},${ey - ay * 10 + ax * 5} ${ex - ax * 10 + ay * 5},${ey - ay * 10 - ax * 5}`;
            return (
              <g key={key} className={`gedge gedge-${e.state ?? 'plain'}`}>
                <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} />
                {g.directed && <polygon points={head} />}
                {e.label !== undefined && (
                  // The label sits at the middle of the curve, nudged off the line.
                  <text x={(sx + 2 * mx + ex) / 4 - uy * 9} y={(sy + 2 * my + ey) / 4 + ux * 9} className="gweight">
                    {e.label}
                  </text>
                )}
              </g>
            );
          })}
          {g.nodes.map((nd) => {
            const at = place.get(String(nd.id))!;
            return (
              <motion.g
                key={String(nd.id)}
                className={`gnode gnode-${nd.state ?? 'plain'}`}
                initial={false}
                animate={{ x: grid ? at.x : 0, y: grid ? at.y : 0 }}
                transition={spring}
              >
                <circle cx={grid ? 0 : at.x} cy={grid ? 0 : at.y} r={R} />
                <text x={grid ? 0 : at.x} y={grid ? 0 : at.y} className={nd.label.length > 3 ? 'small' : undefined}>
                  {nd.label}
                </text>
                {nd.note && (
                  <text x={grid ? 0 : at.x} y={(grid ? 0 : at.y) + (at.d.y < -0.3 ? R + 12 : -R - 8)} className="gnote">
                    {nd.note}
                  </text>
                )}
              </motion.g>
            );
          })}
          {tags.map((t) => (
            <motion.g key={t.name} initial={false} animate={{ x: t.x, y: t.y }} transition={spring} className={`gtag ptr-${t.color}`}>
              <rect x={-(t.name.length * 3.8 + 9)} y={-8} width={t.name.length * 7.6 + 18} height={16} rx={8} />
              <text>{t.name}</text>
            </motion.g>
          ))}
        </svg>
      )}
    </div>
  );
}

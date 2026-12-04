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

export function GraphView({ g }: { g: GraphVisual }) {
  const n = g.nodes.length;
  // The ring grows with the number of nodes, so neighbors on the circle do not touch.
  const ring = n <= 1 ? 0 : Math.max(64, (n * (2 * R + 30)) / (2 * Math.PI));
  const pad = R + 3 * TAG;
  const size = 2 * ring + 2 * pad;
  const c = size / 2;
  const dir = (i: number) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(n, 1);
    return { x: Math.cos(a), y: Math.sin(a) };
  };
  const place = new Map(
    g.nodes.map((nd, i) => {
      const d = dir(i);
      return [String(nd.id), { x: c + ring * d.x, y: c + ring * d.y, d: n === 1 ? { x: 0, y: 1 } : d }];
    }),
  );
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
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="graph-svg">
          {g.edges.map((e) => {
            const a = place.get(String(e.from));
            const b = place.get(String(e.to));
            if (!a || !b) return null;
            const key = `${e.from}>${e.to}`;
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
              </g>
            );
          })}
          {g.nodes.map((nd) => {
            const at = place.get(String(nd.id))!;
            return (
              <g key={String(nd.id)} className={`gnode gnode-${nd.state ?? 'plain'}`}>
                <circle cx={at.x} cy={at.y} r={R} />
                <text x={at.x} y={at.y} className={nd.label.length > 3 ? 'small' : undefined}>
                  {nd.label}
                </text>
                {nd.note && (
                  <text x={at.x} y={at.y + (at.d.y < -0.3 ? R + 12 : -R - 8)} className="gnote">
                    {nd.note}
                  </text>
                )}
              </g>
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

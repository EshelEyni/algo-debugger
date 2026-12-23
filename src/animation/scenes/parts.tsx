import { motion } from 'motion/react';
import type { PointerColor } from '../../types/trace';

/* Shared by the scenes that draw bars. */

export const COLORS: Record<PointerColor, string> = {
  blue: '#8ab4f8',
  purple: '#c58af9',
  orange: '#fcad70',
  green: '#81c995',
  pink: '#ff8bcb',
};
export const ORDER: PointerColor[] = ['blue', 'orange', 'purple', 'green', 'pink'];

export const spring = { type: 'spring', stiffness: 260, damping: 26 } as const;

/** Pointers on the same column stack downward, this far apart. */
const STACK = 24;

interface ScenePointer {
  name: string;
  index: number;
  color?: PointerColor;
}

/** Extra height needed when pointers share a column. */
export function stackHeight(pointers: ScenePointer[]): number {
  const most = Math.max(1, ...pointers.map((p) => pointers.filter((q) => q.index === p.index).length));
  return (most - 1) * STACK;
}

/** Arrows with names under the columns. `x` gives the middle of a column, and `y` is the top of the arrows. */
export function ScenePointers({ pointers, count, x, y }: { pointers: ScenePointer[]; count: number; x: (i: number) => number; y: number }) {
  return pointers.map((p, k) => {
    const color = COLORS[p.color ?? ORDER[k % ORDER.length]];
    const rank = pointers.slice(0, k).filter((q) => q.index === p.index).length;
    return (
      <motion.g
        key={p.name}
        initial={false}
        animate={{ x: x(p.index), y: y + rank * STACK }}
        transition={spring}
        opacity={p.index < 0 || p.index >= count ? 0.55 : 1}
      >
        <path d="M0 2 L-5 9 L5 9 Z" fill={color} />
        <text y={21} textAnchor="middle" fill={color} className="rain-ptr">
          {p.name}
        </text>
      </motion.g>
    );
  });
}

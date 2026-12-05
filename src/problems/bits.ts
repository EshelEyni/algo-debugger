import type { ArrayVisual, CellState } from '../types/trace';
import { array, lift, mark, pointer } from './draw';

/*
 * A number drawn as its bits, the highest bit on the left. Under each cell is the bit's position.
 */

/** The bits of n (as an unsigned 32-bit number), the last `width` of them. `at` points at bit position `at`. */
export function bitsRow(id: string, n: number, label: string, width = 32, at?: number, atName = 'bit'): ArrayVisual {
  const text = (n >>> 0).toString(2).padStart(width, '0').slice(-width);
  const a = { ...array(id, text.split('').map(Number), label), compact: width > 12 };
  a.indexLabels = text.split('').map((_, k) => String(width - 1 - k));
  mark(a, text.split('').map((b, k) => [k, (b === '1' ? 'match' : 'dim') as CellState]));
  if (at !== undefined && at >= 0 && at < width) {
    const k = width - 1 - at;
    mark(a, [[k, 'active']]);
    lift(a, k);
    pointer(a, atName, k, 'blue');
  }
  return a;
}

/** How many bits are needed to show every number in the list (at least 4). */
export const widthFor = (...ns: number[]) => Math.max(4, ...ns.map((n) => (n >>> 0).toString(2).length));

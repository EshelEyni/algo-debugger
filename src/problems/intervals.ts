import type { CellState, GridVisual, PointerColor, Value } from '../types/trace';
import { gridView } from './draw';

/*
 * A timeline for interval problems. Each interval is one row, drawn as a bar over the points it covers.
 * The top row lists the points. Only the interval ends (and any extra points) get a column,
 * so far-apart values still fit.
 */

export interface TimelineOptions {
  /** Color of each interval's bar. Default: compare (yellow). */
  state?: (k: number) => CellState | undefined;
  /** More points to give a column, e.g. the queries. */
  points?: number[];
  /** Tags on interval rows: [name, interval index, color]. */
  tags?: [string, number | undefined, PointerColor][];
  /** Tags on points in the top row: [name, point value, color]. */
  marks?: [string, number | undefined, PointerColor][];
}

export function timeline(id: string, label: string, intervals: number[][], opts: TimelineOptions = {}): GridVisual {
  const cols = [...new Set([...intervals.flat(), ...(opts.points ?? [])])].sort((a, b) => a - b);
  const header: Value[] = cols;
  const rows: Value[][] = [header, ...intervals.map(() => cols.map(() => ''))];
  const g = gridView(id, rows, {
    label,
    state: (r, c) => {
      if (r === 0) return 'dim';
      const [s, e] = intervals[r - 1];
      if (cols[c] < s || cols[c] > e) return undefined;
      return opts.state?.(r - 1) ?? 'compare';
    },
  });
  for (const [name, k, color] of opts.tags ?? []) {
    if (k === undefined || k < 0 || k >= intervals.length) continue;
    (g.pointers ??= []).push({ name, r: k + 1, c: cols.indexOf(intervals[k][0]), color });
  }
  for (const [name, x, color] of opts.marks ?? []) {
    const c = x === undefined ? -1 : cols.indexOf(x);
    if (c < 0) continue;
    (g.pointers ??= []).push({ name, r: 0, c, color });
    (g.lifted ??= []).push({ r: 0, c });
  }
  return g;
}

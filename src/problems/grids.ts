import type { ArrayVisual, GridVisual, StepContext, Value } from '../types/trace';
import { gridView, markCell, pointCell } from './draw';

/*
 * Helpers for grid problems (Number of Islands, Rotting Oranges, …).
 * The solutions keep cells as [r, c] pairs in a queue or a stack; these draw them.
 */

/** "r,c": a key for one cell. */
export const cellKey = (r: Value, c: Value) => `${r},${c}`;

/** The keys of a list of [r, c] pairs (a queue or a stack). Missing → empty. */
export function keySet(cells: Value | undefined): Set<string> {
  if (!Array.isArray(cells)) return new Set();
  return new Set(cells.map((p) => cellKey((p as Value[])[0], (p as Value[])[1])));
}

/** A queue or stack of [r, c] pairs, one [r, c] per cell. Undefined when the variable does not exist yet. */
export function cellList(id: string, cells: Value | undefined, label: string): ArrayVisual | undefined {
  if (!Array.isArray(cells)) return undefined;
  const values = cells.map((p) => [...(p as Value[])]);
  const count = new Map<string, number>();
  // Cell ids follow the cell, so a cell slides along as the queue moves. A repeated cell gets its own id.
  const ids = cells.map((p) => {
    const v = cellKey((p as Value[])[0], (p as Value[])[1]);
    const k = count.get(v) ?? 0;
    count.set(v, k + 1);
    return k === 0 ? v : `${v}#${k}`;
  });
  return { id, label, values, ids };
}

/** A copy of a grid, for test cases (each case and each solution gets its own rows). */
export const copyGrid = <T,>(g: T[][]): T[][] => g.map((row) => [...row]);

/**
 * A grid being explored by a search (BFS or DFS): water dim, visited land faded, cells waiting in the
 * stack or queue yellow, a ring on the cell being explored, and the neighbor being checked green (taken)
 * or red (skipped). The cell being explored is (cr, cc) inside the search, else the scan cell (r, c).
 */
export function exploreGrid(
  ctx: StepContext,
  opts: {
    gridVar: string;
    isWater: (original: Value) => boolean;
    pendingVar: string;
    checkLine: number;
    visited: (r: number, c: number) => boolean;
    show?: (v: Value) => Value;
  },
): GridVisual {
  const v = ctx.vars;
  const input = ctx.input[opts.gridVar] as Value[][];
  const pending = keySet(v[opts.pendingVar]);
  const inside = v.cr !== undefined;
  const g = gridView(`${opts.gridVar}-cells`, v[opts.gridVar] as Value[][], {
    label: opts.gridVar,
    at: inside ? { r: v.cr as number, c: v.cc as number } : { r: v.r as number | undefined, c: v.c as number | undefined },
    atName: inside ? 'cr,cc' : 'r,c',
    show: opts.show,
    state: (r, c) => {
      if (opts.isWater(input[r][c])) return 'dim';
      if (pending.has(cellKey(r, c))) return 'compare';
      if (opts.visited(r, c)) return 'done';
      return undefined;
    },
  });
  if (ctx.line === opts.checkLine - 1) pointCell(g, 'nr,nc', v.nr as number | undefined, v.nc as number | undefined, 'orange');
  if (ctx.line === opts.checkLine && ctx.kind === 'test') {
    markCell(g, v.nr as number, v.nc as number, ctx.cond ? 'match' : 'mismatch');
    pointCell(g, 'nr,nc', v.nr as number, v.nc as number, 'orange');
  }
  return g;
}
